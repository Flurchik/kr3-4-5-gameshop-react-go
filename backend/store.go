package main

import (
	"errors"
	"fmt"
	"math"
	"strings"
	"sync"
	"time"
)

func intPtr(v int) *int {
	return &v
}

type Store struct {
	mu       sync.RWMutex
	products []Product
	promos   map[string]PromoCode
	orders   []Order
	feedback []FeedbackMessage
	nextSeq  int
}

func NewStore() *Store {
	return &Store{
		products: initialProducts(),
		promos: map[string]PromoCode{
			"GAME10":  {Code: "GAME10", DiscountPercent: 10, Label: "Скидка 10% по промокоду GAME10"},
			"START15": {Code: "START15", DiscountPercent: 15, Label: "Скидка 15% по промокоду START15"},
			"VIP20":   {Code: "VIP20", DiscountPercent: 20, Label: "Скидка 20% по промокоду VIP20"},
		},
		orders:   make([]Order, 0),
		feedback: make([]FeedbackMessage, 0),
		nextSeq:  1001,
	}
}

func (s *Store) ListProducts(filter ProductFilter) []Product {
	s.mu.RLock()
	defer s.mu.RUnlock()

	query := strings.TrimSpace(strings.ToLower(strings.ReplaceAll(filter.Query, "ё", "е")))
	useAllGenres := len(filter.Genres) == 0
	for _, g := range filter.Genres {
		if g == "all" {
			useAllGenres = true
			break
		}
	}

	result := make([]Product, 0, len(s.products))
	for _, p := range s.products {
		if !useAllGenres && !containsString(filter.Genres, p.Genre) {
			continue
		}
		if filter.MinPrice != nil && p.Price < *filter.MinPrice {
			continue
		}
		if filter.MaxPrice != nil && p.Price > *filter.MaxPrice {
			continue
		}
		if filter.InStockOnly && !p.InStock {
			continue
		}
		if filter.DiscountOnly && (p.OldPrice == nil || *p.OldPrice <= p.Price) {
			continue
		}
		if query != "" {
			searchable := strings.ToLower(strings.ReplaceAll(
				fmt.Sprintf("%s %s %s %s", p.Title, p.Description, p.Genre, p.GenreLabel),
				"ё", "е",
			))
			if !strings.Contains(searchable, query) {
				continue
			}
		}
		result = append(result, p)
	}
	return result
}

func (s *Store) GetProductByID(id string) (Product, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	for _, p := range s.products {
		if p.ID == id {
			return p, true
		}
	}
	return Product{}, false
}

func (s *Store) ValidatePromo(rawCode string, subtotal int) PromoValidateResponse {
	s.mu.RLock()
	defer s.mu.RUnlock()

	code := strings.ToUpper(strings.TrimSpace(rawCode))
	if code == "" {
		return PromoValidateResponse{
			Valid:      false,
			FinalTotal: subtotal,
			Message:    "Введите промокод.",
		}
	}

	promo, ok := s.promos[code]
	if !ok {
		return PromoValidateResponse{
			Valid:      false,
			Code:       code,
			FinalTotal: subtotal,
			Message:    fmt.Sprintf("Промокод «%s» не найден.", code),
		}
	}

	discountAmount := int(math.Round(float64(subtotal*promo.DiscountPercent) / 100.0))
	finalTotal := subtotal - discountAmount
	if finalTotal < 0 {
		finalTotal = 0
	}

	return PromoValidateResponse{
		Valid:           true,
		Code:            code,
		DiscountPercent: promo.DiscountPercent,
		DiscountAmount:  discountAmount,
		FinalTotal:      finalTotal,
		Message:         fmt.Sprintf("%s (-%d руб.)", promo.Label, discountAmount),
	}
}

func (s *Store) CreateOrder(req CreateOrderRequest) (Order, error) {
	name := strings.TrimSpace(req.Name)
	email := strings.TrimSpace(req.Email)
	phone := strings.TrimSpace(req.Phone)

	if len([]rune(name)) < 2 {
		return Order{}, errors.New("укажите имя (минимум 2 символа)")
	}
	if !strings.Contains(email, "@") || !strings.Contains(email, ".") {
		return Order{}, errors.New("укажите корректный E-mail")
	}
	if len(req.Items) == 0 {
		return Order{}, errors.New("добавьте хотя бы один товар в заказ")
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	subtotal := 0
	details := make([]OrderItemDetail, 0, len(req.Items))

	for _, item := range req.Items {
		if item.Quantity <= 0 {
			continue
		}
		var found *Product
		for i := range s.products {
			if s.products[i].ID == item.ID {
				found = &s.products[i]
				break
			}
		}
		if found == nil {
			return Order{}, fmt.Errorf("товар %s не найден", item.ID)
		}
		if !found.InStock {
			return Order{}, fmt.Errorf("товар «%s» отсутствует в наличии", found.Title)
		}

		subtotal += found.Price * item.Quantity
		details = append(details, OrderItemDetail{
			ID:       found.ID,
			Title:    found.Title,
			Price:    found.Price,
			Quantity: item.Quantity,
		})
	}

	if len(details) == 0 {
		return Order{}, errors.New("некорректное количество товаров")
	}

	promoCode := strings.ToUpper(strings.TrimSpace(req.PromoCode))
	discountAmount := 0
	if promoCode != "" {
		if promo, ok := s.promos[promoCode]; ok {
			discountAmount = int(math.Round(float64(subtotal*promo.DiscountPercent) / 100.0))
		} else {
			promoCode = ""
		}
	}

	finalTotal := subtotal - discountAmount
	if finalTotal < 0 {
		finalTotal = 0
	}

	order := Order{
		OrderNumber:    fmt.Sprintf("#GS-2026-%04d", s.nextSeq),
		Name:           name,
		Email:          email,
		Phone:          phone,
		Payment:        req.Payment,
		Comment:        strings.TrimSpace(req.Comment),
		PromoCode:      promoCode,
		Subtotal:       subtotal,
		DiscountAmount: discountAmount,
		FinalTotal:     finalTotal,
		Items:          details,
		CreatedAt:      time.Now().UTC(),
	}
	s.nextSeq++
	s.orders = append(s.orders, order)
	return order, nil
}

func (s *Store) ListOrders() []Order {
	s.mu.RLock()
	defer s.mu.RUnlock()

	out := make([]Order, len(s.orders))
	copy(out, s.orders)
	return out
}

func (s *Store) CreateFeedback(req FeedbackRequest) (FeedbackMessage, error) {
	name := strings.TrimSpace(req.Name)
	email := strings.TrimSpace(req.Email)
	message := strings.TrimSpace(req.Message)

	if len([]rune(name)) < 2 {
		return FeedbackMessage{}, errors.New("укажите имя (минимум 2 символа)")
	}
	if !strings.Contains(email, "@") || !strings.Contains(email, ".") {
		return FeedbackMessage{}, errors.New("укажите корректный E-mail")
	}
	if message == "" {
		return FeedbackMessage{}, errors.New("введите текст сообщения")
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	entry := FeedbackMessage{
		ID:        len(s.feedback) + 1,
		Name:      name,
		Email:     email,
		Topic:     req.Topic,
		Message:   message,
		CreatedAt: time.Now().UTC(),
	}
	s.feedback = append(s.feedback, entry)
	return entry, nil
}

func containsString(slice []string, target string) bool {
	for _, s := range slice {
		if s == target {
			return true
		}
	}
	return false
}

func initialProducts() []Product {
	return []Product{
		{
			ID:           "minecraft-dungeons",
			SKU:          "GAME-MCD-001",
			Title:        "Minecraft Dungeons",
			FullTitle:    "Minecraft Dungeons: Ultimate Edition",
			Genre:        "action-rpg",
			GenreLabel:   "Экшен-RPG",
			Badge:        "Хит продаж",
			BadgeType:    "hit",
			Price:        1990,
			OldPrice:     intPtr(2490),
			InStock:      true,
			Rating:       4.9,
			ReviewsCount: 42,
			Image:        "/images/product-1-640.jpg",
			Description:  "Экшен-RPG во вселенной Minecraft: зачистка подземелий, артефакты и кооператив.",
			FullDescription: "Динамичная приключенческая экшен-RPG во вселенной Minecraft. Исследуйте полные опасностей " +
				"подземелья, открывайте сотни вариантов снаряжения и могущественных артефактов и побеждайте " +
				"боссов в одиночку или в команде до 4 игроков.",
			Specs: []ProductSpec{
				{Label: "Категория", Value: "Компьютерные игры (Action-RPG, Dungeon Crawler)"},
				{Label: "Платформа", Value: "PC (Steam / Windows 10/11)"},
				{Label: "Разработчик и издатель", Value: "Mojang Studios, Double Eleven / Xbox Game Studios"},
				{Label: "Издание", Value: "Ultimate Edition (базовая игра + все 6 дополнений DLC)"},
				{Label: "Режимы игры", Value: "Одиночная игра, локальный и сетевой кооператив (до 4 игроков)"},
				{Label: "Формат поставки", Value: "Лицензионный цифровой ключ активации на E-mail"},
				{Label: "Язык интерфейса", Value: "Русский, английский и другие языки"},
				{Label: "Возрастной рейтинг", Value: "7+ (для детей и взрослых)"},
				{Label: "Гарантия", Value: "12 месяцев (гарантия активации лицензии)"},
			},
			Reviews: []ProductReview{
				{Author: "Алексей М.", Rating: 5, Date: "2026-09-15", DateText: "15 сентября 2026", Text: "Ключ пришёл на почту буквально через 2 минуты после оплаты! Активировал в лаунчере без проблем, играем с друзьями по сети каждый вечер."},
				{Author: "Дмитрий К.", Rating: 5, Date: "2026-10-02", DateText: "2 октября 2026", Text: "Отличный спин-офф в стиле диаблоида. Очень весёлый кооператив, всё на русском, поддержка быстро ответила на вопрос по активации."},
				{Author: "Екатерина С.", Rating: 5, Date: "2026-10-10", DateText: "10 октября 2026", Text: "Покупала в подарок брату. Цена со скидкой очень приятная. Спасибо магазину за честность и быструю доставку!"},
			},
		},
		{
			ID:           "terraria",
			SKU:          "GAME-TER-002",
			Title:        "Terraria",
			FullTitle:    "Terraria",
			Genre:        "sandbox",
			GenreLabel:   "Песочница",
			Badge:        "Скидка -20%",
			BadgeType:    "discount",
			Price:        349,
			OldPrice:     intPtr(435),
			InStock:      true,
			Rating:       4.9,
			ReviewsCount: 128,
			Image:        "/images/terraria.jpg",
			Description:  "Культовая 2D-песочница с сотнями боссов, крафтом и приключениями.",
			FullDescription: "Копайте, сражайтесь, исследуйте и стройте в культовой 2D-песочнице! Весь мир — в вашем " +
				"распоряжении: создавайте оружие, возводите крепости, побеждайте десятки уникальных боссов " +
				"и играйте вместе с друзьями по сети.",
			Specs: []ProductSpec{
				{Label: "Категория", Value: "Компьютерные игры (Песочница, Приключения, Выживание)"},
				{Label: "Платформа", Value: "PC (Steam / Windows, macOS, Linux)"},
				{Label: "Разработчик и издатель", Value: "Re-Logic"},
				{Label: "Издание", Value: "Стандартное издание (все бесплатные обновления включены)"},
				{Label: "Режимы игры", Value: "Одиночная игра, сетевой кооператив и PvP"},
				{Label: "Формат поставки", Value: "Лицензионный цифровой ключ активации Steam на E-mail"},
				{Label: "Язык интерфейса", Value: "Русский, английский и другие языки"},
				{Label: "Возрастной рейтинг", Value: "12+"},
				{Label: "Гарантия", Value: "12 месяцев (гарантия активации лицензии)"},
			},
			Reviews: []ProductReview{
				{Author: "Илья В.", Rating: 5, Date: "2026-09-20", DateText: "20 сентября 2026", Text: "Классика на все времена. Ключ активировался в Steam мгновенно, сразу пошли с друзьями в мастер-режим."},
				{Author: "Мария Т.", Rating: 5, Date: "2026-10-05", DateText: "5 октября 2026", Text: "Очень выгодная цена со скидкой. Получила ключ на почту через минуту после оплаты."},
				{Author: "Никита П.", Rating: 5, Date: "2026-10-14", DateText: "14 октября 2026", Text: "Сотни часов контента за небольшие деньги. Всё работает отлично!"},
			},
		},
		{
			ID:           "gta5",
			SKU:          "GAME-GTA-003",
			Title:        "Grand Theft Auto V: Premium",
			FullTitle:    "Grand Theft Auto V: Premium Edition",
			Genre:        "open-world",
			GenreLabel:   "Открытый мир",
			Badge:        "Топ продаж",
			BadgeType:    "hit",
			Price:        1490,
			OldPrice:     nil,
			InStock:      true,
			Rating:       4.8,
			ReviewsCount: 95,
			Image:        "/images/gta5.jpg",
			Description:  "Сюжетная кампания в Лос-Сантосе и доступ к миру GTA Online.",
			FullDescription: "Испытайте переплетающиеся истории трёх героев в огромном открытом мире Лос-Сантоса и округа Блэйн. " +
				"Издание Premium Edition включает полную сюжетную кампанию, свободный доступ к GTA Online и стартовый набор «Преступная организация».",
			Specs: []ProductSpec{
				{Label: "Категория", Value: "Компьютерные игры (Экшен, Открытый мир)"},
				{Label: "Платформа", Value: "PC (Rockstar Games Launcher / Steam)"},
				{Label: "Разработчик и издатель", Value: "Rockstar North / Rockstar Games"},
				{Label: "Издание", Value: "Premium Edition + Criminal Enterprise Starter Pack"},
				{Label: "Режимы игры", Value: "Сюжетная кампания, многопользовательский режим GTA Online"},
				{Label: "Формат поставки", Value: "Лицензионный цифровой ключ активации на E-mail"},
				{Label: "Язык интерфейса", Value: "Русские субтитры, английская озвучка"},
				{Label: "Возрастной рейтинг", Value: "18+"},
				{Label: "Гарантия", Value: "12 месяцев (гарантия активации лицензии)"},
			},
			Reviews: []ProductReview{
				{Author: "Артём Л.", Rating: 5, Date: "2026-09-11", DateText: "11 сентября 2026", Text: "Взял Premium Edition ради бонусов для GTA Online. Ключ пришёл сразу, стартовый капитал начислился без проблем."},
				{Author: "Олег Д.", Rating: 5, Date: "2026-09-28", DateText: "28 сентября 2026", Text: "Отличный магазин, покупаю уже третью игру. Всё честно и быстро."},
				{Author: "Сергей Н.", Rating: 4, Date: "2026-10-08", DateText: "8 октября 2026", Text: "Игра качается долго из-за веса, но сам ключ активировался с первой попытки."},
			},
		},
		{
			ID:           "witcher3",
			SKU:          "GAME-W3-004",
			Title:        "Ведьмак 3: Дикая Охота",
			FullTitle:    "Ведьмак 3: Дикая Охота (GOTY)",
			Genre:        "action-rpg",
			GenreLabel:   "Экшен-RPG",
			Badge:        "Хит",
			BadgeType:    "hit",
			Price:        890,
			OldPrice:     intPtr(1190),
			InStock:      true,
			Rating:       5.0,
			ReviewsCount: 164,
			Image:        "/images/witcher3.jpg",
			Description:  "Эпическая ролевая игра в открытом мире тёмного фэнтези.",
			FullDescription: "Вы — Геральт из Ривии, наёмный охотник на чудовищ. В вашем распоряжении целый континент, " +
				"охваченный войной. Издание «Игра года» включает базовую историю и два масштабных сюжетных дополнения: «Каменные сердца» и «Кровь и вино».",
			Specs: []ProductSpec{
				{Label: "Категория", Value: "Компьютерные игры (Action-RPG, Открытый мир)"},
				{Label: "Платформа", Value: "PC (Steam / GOG)"},
				{Label: "Разработчик и издатель", Value: "CD PROJEKT RED"},
				{Label: "Издание", Value: "Game of the Year Edition (базовая игра + 2 крупных DLC)"},
				{Label: "Режимы игры", Value: "Одиночная сюжетная кампания"},
				{Label: "Формат поставки", Value: "Лицензионный цифровой ключ активации на E-mail"},
				{Label: "Язык интерфейса", Value: "Полностью на русском языке (озвучка и субтитры)"},
				{Label: "Возрастной рейтинг", Value: "18+"},
				{Label: "Гарантия", Value: "12 месяцев (гарантия активации лицензии)"},
			},
			Reviews: []ProductReview{
				{Author: "Владимир Р.", Rating: 5, Date: "2026-09-18", DateText: "18 сентября 2026", Text: "Шедевр RPG. За 890 рублей со всеми дополнениями — просто подарок. Активация прошла за секунду."},
				{Author: "Анна К.", Rating: 5, Date: "2026-10-01", DateText: "1 октября 2026", Text: "Наконец-то прошла «Кровь и вино» в обновлённой некстген-версии. Всё на русском, работает идеально."},
				{Author: "Максим Г.", Rating: 5, Date: "2026-10-12", DateText: "12 октября 2026", Text: "Быстрая доставка ключа и отличная цена."},
			},
		},
		{
			ID:           "cyberpunk",
			SKU:          "GAME-CP77-005",
			Title:        "Cyberpunk 2077",
			FullTitle:    "Cyberpunk 2077: Ultimate Edition",
			Genre:        "open-world",
			GenreLabel:   "Открытый мир",
			Badge:        "Скидка -27%",
			BadgeType:    "discount",
			Price:        2190,
			OldPrice:     intPtr(2990),
			InStock:      true,
			Rating:       4.8,
			ReviewsCount: 73,
			Image:        "/images/cyberpunk.jpg",
			Description:  "Приключенческая ролевая игра в мегаполисе будущего Найт-Сити.",
			FullDescription: "Погрузитесь во вселенную киберпанка в роли наёмника Ви, борющегося за выживание в Найт-Сити. " +
				"Прокачивайте киберимпланты, выбирайте свой стиль прохождения и влияйте на исход истории в городе будущего.",
			Specs: []ProductSpec{
				{Label: "Категория", Value: "Компьютерные игры (Action-RPG, Киберпанк, Открытый мир)"},
				{Label: "Платформа", Value: "PC (Steam / GOG)"},
				{Label: "Разработчик и издатель", Value: "CD PROJEKT RED"},
				{Label: "Издание", Value: "Ultimate Edition (обновление 2.1 + Phantom Liberty)"},
				{Label: "Режимы игры", Value: "Одиночная сюжетная кампания"},
				{Label: "Формат поставки", Value: "Лицензионный цифровой ключ активации на E-mail"},
				{Label: "Язык интерфейса", Value: "Русские субтитры и интерфейс"},
				{Label: "Возрастной рейтинг", Value: "18+"},
				{Label: "Гарантия", Value: "12 месяцев (гарантия активации лицензии)"},
			},
			Reviews: []ProductReview{
				{Author: "Денис С.", Rating: 5, Date: "2026-09-25", DateText: "25 сентября 2026", Text: "После патча 2.0 и Phantom Liberty игра ощущается невероятно. С промокодом вышло очень выгодно."},
				{Author: "Егор М.", Rating: 5, Date: "2026-10-06", DateText: "6 октября 2026", Text: "Ключ получил моментально на почту. Атмосфера Найт-Сити затягивает с первых минут."},
				{Author: "Ксения Б.", Rating: 5, Date: "2026-10-16", DateText: "16 октября 2026", Text: "Отличный сервис, без задержек и лишних комиссий."},
			},
		},
		{
			ID:           "hollowknight",
			SKU:          "GAME-HK-006",
			Title:        "Hollow Knight",
			FullTitle:    "Hollow Knight: Voidheart Edition",
			Genre:        "action-rpg",
			GenreLabel:   "Экшен-RPG",
			Badge:        "Нет в наличии",
			BadgeType:    "out",
			Price:        550,
			OldPrice:     nil,
			InStock:      false,
			Rating:       4.9,
			ReviewsCount: 88,
			Image:        "/images/hollowknight.jpg",
			Description:  "Атмосферная метроидвания в заброшенном подземном королевстве.",
			FullDescription: "Отправляйтесь в глубины забытого королевства Халлоунест. Сражайтесь с осквернёнными существами, " +
				"открывайте новые способности и исследуйте извилистые пещеры в нарисованной вручную метроидвании.",
			Specs: []ProductSpec{
				{Label: "Категория", Value: "Компьютерные игры (Метроидвания, Экшен-платформер)"},
				{Label: "Платформа", Value: "PC (Steam / Windows, macOS, Linux)"},
				{Label: "Разработчик и издатель", Value: "Team Cherry"},
				{Label: "Издание", Value: "Voidheart Edition (включает все 4 бесплатных дополнения)"},
				{Label: "Режимы игры", Value: "Одиночная игра"},
				{Label: "Формат поставки", Value: "Лицензионный цифровой ключ активации Steam на E-mail"},
				{Label: "Язык интерфейса", Value: "Русский, английский и другие языки"},
				{Label: "Возрастной рейтинг", Value: "7+"},
				{Label: "Гарантия", Value: "12 месяцев (гарантия активации лицензии)"},
			},
			Reviews: []ProductReview{
				{Author: "Павел Ж.", Rating: 5, Date: "2026-08-30", DateText: "30 августа 2026", Text: "Лучшая метроидвания из всех, что проходил. Боёвка, музыка и дизайн локаций на высоте."},
				{Author: "Тимур А.", Rating: 5, Date: "2026-09-12", DateText: "12 сентября 2026", Text: "Брал ещё когда ключи были в наличии. Жду пополнения, чтобы взять другу в подарок."},
				{Author: "София Л.", Rating: 5, Date: "2026-09-21", DateText: "21 сентября 2026", Text: "Очень красивая и сложная игра, затягивает на десятки часов."},
			},
		},
		{
			ID:           "diablo4",
			SKU:          "GS-2026-007",
			Title:        "Diablo IV",
			FullTitle:    "Diablo IV — Цифровой ключ (PC)",
			Genre:        "action-rpg",
			GenreLabel:   "Экшен-RPG",
			Badge:        "Хит продаж",
			BadgeType:    "hit",
			Price:        3490,
			OldPrice:     intPtr(4490),
			InStock:      true,
			Rating:       4.8,
			ReviewsCount: 194,
			Image:        "/images/diablo4.jpg",
			Description:  "Мрачная экшен-RPG нового поколения в мире Санктуария с открытым миром и кооперативом.",
			FullDescription: "Вернитесь во тьму Санктуария в Diablo IV. Исследуйте огромный бесшовный мир, " +
				"развивайте уникальных героев, зачищайте подземелья кошмаров и сражайтесь с армиями Лилит в одиночку или с друзьями.",
			Specs: []ProductSpec{
				{Label: "Жанр", Value: "Экшен-RPG (Hack and Slash)"},
				{Label: "Платформа", Value: "PC (Steam / Battle.net)"},
				{Label: "Язык", Value: "Русский (текст и озвучка), английский"},
				{Label: "Режим игры", Value: "Одиночная игра, онлайн-кооператив, PvP"},
				{Label: "Издатель", Value: "Blizzard Entertainment"},
				{Label: "Доставка", Value: "Моментально на E-mail (цифровой ключ)"},
			},
			Reviews: []ProductReview{
				{Author: "Артём В.", Rating: 5, Date: "2026-10-18", DateText: "18 октября 2026", Text: "Ключ пришёл сразу после оплаты. Отличная атмосфера, мрачный стиль и динамичная боёвка."},
				{Author: "Мария К.", Rating: 5, Date: "2026-10-25", DateText: "25 октября 2026", Text: "Играем с друзьями в кооперативе каждый вечер. Сезонный контент очень радует."},
			},
		},
		{
			ID:           "7-days-to-die",
			SKU:          "GS-2026-008",
			Title:        "7 Days to Die",
			FullTitle:    "7 Days to Die — Цифровой ключ (PC)",
			Genre:        "survival",
			GenreLabel:   "Выживание",
			Badge:        "Скидка -25%",
			BadgeType:    "sale",
			Price:        1190,
			OldPrice:     intPtr(1590),
			InStock:      true,
			Rating:       4.7,
			ReviewsCount: 162,
			Image:        "/images/7daystodie.jpg",
			Description:  "Выживание в постапокалиптическом открытом мире с крафтом, строительством базы и ордами зомби.",
			FullDescription: "Собирайте ресурсы, стройте укреплённые убежища, создавайте оружие и отбивайтесь от орд зомби каждые семь дней " +
				"в хардкорной песочнице на выживание с полностью разрушаемым окружением.",
			Specs: []ProductSpec{
				{Label: "Жанр", Value: "Выживание, песочница, хоррор"},
				{Label: "Платформа", Value: "PC (Steam / Windows, Linux)"},
				{Label: "Язык", Value: "Русский (интерфейс и субтитры), английский"},
				{Label: "Режим игры", Value: "Одиночная игра, онлайн-кооператив, мультиплеер"},
				{Label: "Издатель", Value: "The Fun Pimps"},
				{Label: "Доставка", Value: "Моментально на E-mail (цифровой ключ)"},
			},
			Reviews: []ProductReview{
				{Author: "Игорь Д.", Rating: 5, Date: "2026-10-11", DateText: "11 октября 2026", Text: "Лучший сурвайвал для компании. Строительство базы перед 7-й ночью дарит море адреналина."},
				{Author: "Никита П.", Rating: 4, Date: "2026-10-22", DateText: "22 октября 2026", Text: "Отличная цена со скидкой, ключ активировался в Steam без проблем."},
			},
		},
		{
			ID:           "repo",
			SKU:          "GS-2026-009",
			Title:        "R.E.P.O.",
			FullTitle:    "R.E.P.O. — Цифровой ключ (PC)",
			Genre:        "horror",
			GenreLabel:   "Кооп-хоррор",
			Badge:        "Новинка",
			BadgeType:    "new",
			Price:        385,
			OldPrice:     nil,
			InStock:      true,
			Rating:       4.9,
			ReviewsCount: 238,
			Image:        "/images/repo.jpg",
			Description:  "Весёлый и пугающий физический кооп-хоррор о поиске ценных предметов в заброшенных локациях.",
			FullDescription: "Объединяйтесь в команду до 6 игроков, используйте физический захват для аккуратной транспортировки хрупких артефактов " +
				"и спасайтесь от жутких монстров в напряжённом кооперативном хорроре R.E.P.O.",
			Specs: []ProductSpec{
				{Label: "Жанр", Value: "Кооп-хоррор, экшен"},
				{Label: "Платформа", Value: "PC (Steam / Windows)"},
				{Label: "Язык", Value: "Английский (интуитивный интерфейс)"},
				{Label: "Режим игры", Value: "Онлайн-кооператив (до 6 игроков)"},
				{Label: "Издатель", Value: "semiwork"},
				{Label: "Доставка", Value: "Моментально на E-mail (цифровой ключ)"},
			},
			Reviews: []ProductReview{
				{Author: "Владислав Р.", Rating: 5, Date: "2026-10-29", DateText: "29 октября 2026", Text: "Смешно и страшно одновременно! Физика предметов и голосовой чат делают каждую вылазку уникальной."},
				{Author: "Алина Г.", Rating: 5, Date: "2026-11-02", DateText: "2 ноября 2026", Text: "Взяли ключи всей компанией, активировались мгновенно. Однозначно хит вечеров."},
			},
		},
	}
}
