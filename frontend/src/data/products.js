export const CATALOG_PRODUCTS = [
  {
    id: 'minecraft-dungeons',
    sku: 'GAME-MCD-001',
    title: 'Minecraft Dungeons',
    fullTitle: 'Minecraft Dungeons: Ultimate Edition',
    genre: 'action-rpg',
    genreLabel: 'Экшен-RPG',
    badge: 'Хит продаж',
    badgeType: 'hit',
    price: 1990,
    oldPrice: 2490,
    inStock: true,
    rating: 4.9,
    reviewsCount: 42,
    image: '/images/product-1-640.jpg',
    description: 'Экшен-RPG во вселенной Minecraft: зачистка подземелий, артефакты и кооператив.',
    fullDescription:
      'Динамичная приключенческая экшен-RPG во вселенной Minecraft. Исследуйте полные опасностей ' +
      'подземелья, открывайте сотни вариантов снаряжения и могущественных артефактов и побеждайте ' +
      'боссов в одиночку или в команде до 4 игроков.',
    specs: [
      { label: 'Категория', value: 'Компьютерные игры (Action-RPG, Dungeon Crawler)' },
      { label: 'Платформа', value: 'PC (Steam / Windows 10/11)' },
      { label: 'Разработчик и издатель', value: 'Mojang Studios, Double Eleven / Xbox Game Studios' },
      { label: 'Издание', value: 'Ultimate Edition (базовая игра + все 6 дополнений DLC)' },
      { label: 'Режимы игры', value: 'Одиночная игра, локальный и сетевой кооператив (до 4 игроков)' },
      { label: 'Формат поставки', value: 'Лицензионный цифровой ключ активации на E-mail' },
      { label: 'Язык интерфейса', value: 'Русский, английский и другие языки' },
      { label: 'Возрастной рейтинг', value: '7+ (для детей и взрослых)' },
      { label: 'Гарантия', value: '12 месяцев (гарантия активации лицензии)' }
    ],
    reviews: [
      {
        author: 'Алексей М.',
        rating: 5,
        date: '2026-09-15',
        dateText: '15 сентября 2026',
        text: 'Ключ пришёл на почту буквально через 2 минуты после оплаты! Активировал в лаунчере без проблем, играем с друзьями по сети каждый вечер.'
      },
      {
        author: 'Дмитрий К.',
        rating: 5,
        date: '2026-10-02',
        dateText: '2 октября 2026',
        text: 'Отличный спин-офф в стиле диаблоида. Очень весёлый кооператив, всё на русском, поддержка быстро ответила на вопрос по активации.'
      },
      {
        author: 'Екатерина С.',
        rating: 5,
        date: '2026-10-10',
        dateText: '10 октября 2026',
        text: 'Покупала в подарок брату. Цена со скидкой очень приятная. Спасибо магазину за честность и быструю доставку!'
      }
    ]
  },
  {
    id: 'terraria',
    sku: 'GAME-TER-002',
    title: 'Terraria',
    fullTitle: 'Terraria',
    genre: 'sandbox',
    genreLabel: 'Песочница',
    badge: 'Скидка -20%',
    badgeType: 'discount',
    price: 349,
    oldPrice: 435,
    inStock: true,
    rating: 4.9,
    reviewsCount: 128,
    image: '/images/terraria.jpg',
    description: 'Культовая 2D-песочница с сотнями боссов, крафтом и приключениями.',
    fullDescription:
      'Копайте, сражайтесь, исследуйте и стройте в культовой 2D-песочнице! Весь мир — в вашем ' +
      'распоряжении: создавайте оружие, возводите крепости, побеждайте десятки уникальных боссов ' +
      'и играйте вместе с друзьями по сети.',
    specs: [
      { label: 'Категория', value: 'Компьютерные игры (Песочница, Приключения, Выживание)' },
      { label: 'Платформа', value: 'PC (Steam / Windows, macOS, Linux)' },
      { label: 'Разработчик и издатель', value: 'Re-Logic' },
      { label: 'Издание', value: 'Стандартное издание (все бесплатные обновления включены)' },
      { label: 'Режимы игры', value: 'Одиночная игра, сетевой кооператив и PvP' },
      { label: 'Формат поставки', value: 'Лицензионный цифровой ключ активации Steam на E-mail' },
      { label: 'Язык интерфейса', value: 'Русский, английский и другие языки' },
      { label: 'Возрастной рейтинг', value: '12+' },
      { label: 'Гарантия', value: '12 месяцев (гарантия активации лицензии)' }
    ],
    reviews: [
      {
        author: 'Илья В.',
        rating: 5,
        date: '2026-09-20',
        dateText: '20 сентября 2026',
        text: 'Классика на все времена. Ключ активировался в Steam мгновенно, сразу пошли с друзьями в мастер-режим.'
      },
      {
        author: 'Мария Т.',
        rating: 5,
        date: '2026-10-05',
        dateText: '5 октября 2026',
        text: 'Очень выгодная цена со скидкой. Получила ключ на почту через минуту после оплаты.'
      },
      {
        author: 'Никита П.',
        rating: 5,
        date: '2026-10-14',
        dateText: '14 октября 2026',
        text: 'Сотни часов контента за небольшие деньги. Всё работает отлично!'
      }
    ]
  },
  {
    id: 'gta5',
    sku: 'GAME-GTA-003',
    title: 'Grand Theft Auto V: Premium',
    fullTitle: 'Grand Theft Auto V: Premium Edition',
    genre: 'open-world',
    genreLabel: 'Открытый мир',
    badge: 'Топ продаж',
    badgeType: 'hit',
    price: 1490,
    oldPrice: null,
    inStock: true,
    rating: 4.8,
    reviewsCount: 95,
    image: '/images/gta5.jpg',
    description: 'Сюжетная кампания в Лос-Сантосе и доступ к миру GTA Online.',
    fullDescription:
      'Испытайте переплетающиеся истории трёх героев в огромном открытом мире Лос-Сантоса и округа Блэйн. ' +
      'Издание Premium Edition включает полную сюжетную кампанию, свободный доступ к GTA Online и стартовый набор «Преступная организация».',
    specs: [
      { label: 'Категория', value: 'Компьютерные игры (Экшен, Открытый мир)' },
      { label: 'Платформа', value: 'PC (Rockstar Games Launcher / Steam)' },
      { label: 'Разработчик и издатель', value: 'Rockstar North / Rockstar Games' },
      { label: 'Издание', value: 'Premium Edition + Criminal Enterprise Starter Pack' },
      { label: 'Режимы игры', value: 'Сюжетная кампания, многопользовательский режим GTA Online' },
      { label: 'Формат поставки', value: 'Лицензионный цифровой ключ активации на E-mail' },
      { label: 'Язык интерфейса', value: 'Русские субтитры, английская озвучка' },
      { label: 'Возрастной рейтинг', value: '18+' },
      { label: 'Гарантия', value: '12 месяцев (гарантия активации лицензии)' }
    ],
    reviews: [
      {
        author: 'Артём Л.',
        rating: 5,
        date: '2026-09-11',
        dateText: '11 сентября 2026',
        text: 'Взял Premium Edition ради бонусов для GTA Online. Ключ пришёл сразу, стартовый капитал начислился без проблем.'
      },
      {
        author: 'Олег Д.',
        rating: 5,
        date: '2026-09-28',
        dateText: '28 сентября 2026',
        text: 'Отличный магазин, покупаю уже третью игру. Всё честно и быстро.'
      },
      {
        author: 'Сергей Н.',
        rating: 4,
        date: '2026-10-08',
        dateText: '8 октября 2026',
        text: 'Игра качается долго из-за веса, но сам ключ активировался с первой попытки.'
      }
    ]
  },
  {
    id: 'witcher3',
    sku: 'GAME-W3-004',
    title: 'Ведьмак 3: Дикая Охота',
    fullTitle: 'Ведьмак 3: Дикая Охота (GOTY)',
    genre: 'action-rpg',
    genreLabel: 'Экшен-RPG',
    badge: 'Хит',
    badgeType: 'hit',
    price: 890,
    oldPrice: 1190,
    inStock: true,
    rating: 5.0,
    reviewsCount: 164,
    image: '/images/witcher3.jpg',
    description: 'Эпическая ролевая игра в открытом мире тёмного фэнтези.',
    fullDescription:
      'Вы — Геральт из Ривии, наёмный охотник на чудовищ. В вашем распоряжении целый континент, ' +
      'охваченный войной. Издание «Игра года» включает базовую историю и два масштабных сюжетных дополнения: «Каменные сердца» и «Кровь и вино».',
    specs: [
      { label: 'Категория', value: 'Компьютерные игры (Action-RPG, Открытый мир)' },
      { label: 'Платформа', value: 'PC (Steam / GOG)' },
      { label: 'Разработчик и издатель', value: 'CD PROJEKT RED' },
      { label: 'Издание', value: 'Game of the Year Edition (базовая игра + 2 крупных DLC)' },
      { label: 'Режимы игры', value: 'Одиночная сюжетная кампания' },
      { label: 'Формат поставки', value: 'Лицензионный цифровой ключ активации на E-mail' },
      { label: 'Язык интерфейса', value: 'Полностью на русском языке (озвучка и субтитры)' },
      { label: 'Возрастной рейтинг', value: '18+' },
      { label: 'Гарантия', value: '12 месяцев (гарантия активации лицензии)' }
    ],
    reviews: [
      {
        author: 'Владимир Р.',
        rating: 5,
        date: '2026-09-18',
        dateText: '18 сентября 2026',
        text: 'Шедевр RPG. За 890 рублей со всеми дополнениями — просто подарок. Активация прошла за секунду.'
      },
      {
        author: 'Анна К.',
        rating: 5,
        date: '2026-10-01',
        dateText: '1 октября 2026',
        text: 'Наконец-то прошла «Кровь и вино» в обновлённой некстген-версии. Всё на русском, работает идеально.'
      },
      {
        author: 'Максим Г.',
        rating: 5,
        date: '2026-10-12',
        dateText: '12 октября 2026',
        text: 'Быстрая доставка ключа и отличная цена.'
      }
    ]
  },
  {
    id: 'cyberpunk',
    sku: 'GAME-CP77-005',
    title: 'Cyberpunk 2077',
    fullTitle: 'Cyberpunk 2077: Ultimate Edition',
    genre: 'open-world',
    genreLabel: 'Открытый мир',
    badge: 'Скидка -27%',
    badgeType: 'discount',
    price: 2190,
    oldPrice: 2990,
    inStock: true,
    rating: 4.8,
    reviewsCount: 73,
    image: '/images/cyberpunk.jpg',
    description: 'Приключенческая ролевая игра в мегаполисе будущего Найт-Сити.',
    fullDescription:
      'Погрузитесь во вселенную киберпанка в роли наёмника Ви, борющегося за выживание в Найт-Сити. ' +
      'Прокачивайте киберимпланты, выбирайте свой стиль прохождения и влияйте на исход истории в городе будущего.',
    specs: [
      { label: 'Категория', value: 'Компьютерные игры (Action-RPG, Киберпанк, Открытый мир)' },
      { label: 'Платформа', value: 'PC (Steam / GOG)' },
      { label: 'Разработчик и издатель', value: 'CD PROJEKT RED' },
      { label: 'Издание', value: 'Ultimate Edition (обновление 2.1 + Phantom Liberty)' },
      { label: 'Режимы игры', value: 'Одиночная сюжетная кампания' },
      { label: 'Формат поставки', value: 'Лицензионный цифровой ключ активации на E-mail' },
      { label: 'Язык интерфейса', value: 'Русские субтитры и интерфейс' },
      { label: 'Возрастной рейтинг', value: '18+' },
      { label: 'Гарантия', value: '12 месяцев (гарантия активации лицензии)' }
    ],
    reviews: [
      {
        author: 'Денис С.',
        rating: 5,
        date: '2026-09-25',
        dateText: '25 сентября 2026',
        text: 'После патча 2.0 и Phantom Liberty игра ощущается невероятно. С промокодом вышло очень выгодно.'
      },
      {
        author: 'Егор М.',
        rating: 5,
        date: '2026-10-06',
        dateText: '6 октября 2026',
        text: 'Ключ получил моментально на почту. Атмосфера Найт-Сити затягивает с первых минут.'
      },
      {
        author: 'Ксения Б.',
        rating: 5,
        date: '2026-10-16',
        dateText: '16 октября 2026',
        text: 'Отличный сервис, без задержек и лишних комиссий.'
      }
    ]
  },
  {
    id: 'hollowknight',
    sku: 'GAME-HK-006',
    title: 'Hollow Knight',
    fullTitle: 'Hollow Knight: Voidheart Edition',
    genre: 'action-rpg',
    genreLabel: 'Экшен-RPG',
    badge: 'Нет в наличии',
    badgeType: 'out',
    price: 550,
    oldPrice: null,
    inStock: false,
    rating: 4.9,
    reviewsCount: 88,
    image: '/images/hollowknight.jpg',
    description: 'Атмосферная метроидвания в заброшенном подземном королевстве.',
    fullDescription:
      'Отправляйтесь в глубины забытого королевства Халлоунест. Сражайтесь с осквернёнными существами, ' +
      'открывайте новые способности и исследуйте извилистые пещеры в нарисованной вручную метроидвании.',
    specs: [
      { label: 'Категория', value: 'Компьютерные игры (Метроидвания, Экшен-платформер)' },
      { label: 'Платформа', value: 'PC (Steam / Windows, macOS, Linux)' },
      { label: 'Разработчик и издатель', value: 'Team Cherry' },
      { label: 'Издание', value: 'Voidheart Edition (включает все 4 бесплатных дополнения)' },
      { label: 'Режимы игры', value: 'Одиночная игра' },
      { label: 'Формат поставки', value: 'Лицензионный цифровой ключ активации Steam на E-mail' },
      { label: 'Язык интерфейса', value: 'Русский, английский и другие языки' },
      { label: 'Возрастной рейтинг', value: '7+' },
      { label: 'Гарантия', value: '12 месяцев (гарантия активации лицензии)' }
    ],
    reviews: [
      {
        author: 'Павел Ж.',
        rating: 5,
        date: '2026-08-30',
        dateText: '30 августа 2026',
        text: 'Лучшая метроидвания из всех, что проходил. Боёвка, музыка и дизайн локаций на высоте.'
      },
      {
        author: 'Тимур А.',
        rating: 5,
        date: '2026-09-12',
        dateText: '12 сентября 2026',
        text: 'Брал ещё когда ключи были в наличии. Жду пополнения, чтобы взять другу в подарок.'
      },
      {
        author: 'София Л.',
        rating: 5,
        date: '2026-09-21',
        dateText: '21 сентября 2026',
        text: 'Очень красивая и сложная игра, затягивает на десятки часов.'
      }
    ]
  },
  {
    id: 'diablo4',
    sku: 'GS-2026-007',
    title: 'Diablo IV',
    fullTitle: 'Diablo IV — Цифровой ключ (PC)',
    genre: 'action-rpg',
    genreLabel: 'Экшен-RPG',
    badge: 'Хит продаж',
    badgeType: 'hit',
    price: 3490,
    oldPrice: 4490,
    inStock: true,
    rating: 4.8,
    reviewsCount: 194,
    image: '/images/diablo4.jpg',
    description: 'Мрачная экшен-RPG нового поколения в мире Санктуария с открытым миром и кооперативом.',
    fullDescription:
      'Вернитесь во тьму Санктуария в Diablo IV. Исследуйте огромный бесшовный мир, ' +
      'развивайте уникальных героев, зачищайте подземелья кошмаров и сражайтесь с армиями Лилит в одиночку или с друзьями.',
    specs: [
      { label: 'Жанр', value: 'Экшен-RPG (Hack and Slash)' },
      { label: 'Платформа', value: 'PC (Steam / Battle.net)' },
      { label: 'Язык', value: 'Русский (текст и озвучка), английский' },
      { label: 'Режим игры', value: 'Одиночная игра, онлайн-кооператив, PvP' },
      { label: 'Издатель', value: 'Blizzard Entertainment' },
      { label: 'Доставка', value: 'Моментально на E-mail (цифровой ключ)' }
    ],
    reviews: [
      {
        author: 'Артём В.',
        rating: 5,
        date: '2026-10-18',
        dateText: '18 октября 2026',
        text: 'Ключ пришёл сразу после оплаты. Отличная атмосфера, мрачный стиль и динамичная боёвка.'
      },
      {
        author: 'Мария К.',
        rating: 5,
        date: '2026-10-25',
        dateText: '25 октября 2026',
        text: 'Играем с друзьями в кооперативе каждый вечер. Сезонный контент очень радует.'
      }
    ]
  },
  {
    id: '7-days-to-die',
    sku: 'GS-2026-008',
    title: '7 Days to Die',
    fullTitle: '7 Days to Die — Цифровой ключ (PC)',
    genre: 'survival',
    genreLabel: 'Выживание',
    badge: 'Скидка -25%',
    badgeType: 'sale',
    price: 1190,
    oldPrice: 1590,
    inStock: true,
    rating: 4.7,
    reviewsCount: 162,
    image: '/images/7daystodie.jpg',
    description: 'Выживание в постапокалиптическом открытом мире с крафтом, строительством базы и ордами зомби.',
    fullDescription:
      'Собирайте ресурсы, стройте укреплённые убежища, создавайте оружие и отбивайтесь от орд зомби каждые семь дней ' +
      'в хардкорной песочнице на выживание с полностью разрушаемым окружением.',
    specs: [
      { label: 'Жанр', value: 'Выживание, песочница, хоррор' },
      { label: 'Платформа', value: 'PC (Steam / Windows, Linux)' },
      { label: 'Язык', value: 'Русский (интерфейс и субтитры), английский' },
      { label: 'Режим игры', value: 'Одиночная игра, онлайн-кооператив, мультиплеер' },
      { label: 'Издатель', value: 'The Fun Pimps' },
      { label: 'Доставка', value: 'Моментально на E-mail (цифровой ключ)' }
    ],
    reviews: [
      {
        author: 'Игорь Д.',
        rating: 5,
        date: '2026-10-11',
        dateText: '11 октября 2026',
        text: 'Лучший сурвайвал для компании. Строительство базы перед 7-й ночью дарит море адреналина.'
      },
      {
        author: 'Никита П.',
        rating: 4,
        date: '2026-10-22',
        dateText: '22 октября 2026',
        text: 'Отличная цена со скидкой, ключ активировался в Steam без проблем.'
      }
    ]
  },
  {
    id: 'repo',
    sku: 'GS-2026-009',
    title: 'R.E.P.O.',
    fullTitle: 'R.E.P.O. — Цифровой ключ (PC)',
    genre: 'horror',
    genreLabel: 'Кооп-хоррор',
    badge: 'Новинка',
    badgeType: 'new',
    price: 385,
    oldPrice: null,
    inStock: true,
    rating: 4.9,
    reviewsCount: 238,
    image: '/images/repo.jpg',
    description: 'Весёлый и пугающий физический кооп-хоррор о поиске ценных предметов в заброшенных локациях.',
    fullDescription:
      'Объединяйтесь в команду до 6 игроков, используйте физический захват для аккуратной транспортировки хрупких артефактов ' +
      'и спасайтесь от жутких монстров в напряжённом кооперативном хорроре R.E.P.O.',
    specs: [
      { label: 'Жанр', value: 'Кооп-хоррор, экшен' },
      { label: 'Платформа', value: 'PC (Steam / Windows)' },
      { label: 'Язык', value: 'Английский (интуитивный интерфейс)' },
      { label: 'Режим игры', value: 'Онлайн-кооператив (до 6 игроков)' },
      { label: 'Издатель', value: 'semiwork' },
      { label: 'Доставка', value: 'Моментально на E-mail (цифровой ключ)' }
    ],
    reviews: [
      {
        author: 'Владислав Р.',
        rating: 5,
        date: '2026-10-29',
        dateText: '29 октября 2026',
        text: 'Смешно и страшно одновременно! Физика предметов и голосовой чат делают каждую вылазку уникальной.'
      },
      {
        author: 'Алина Г.',
        rating: 5,
        date: '2026-11-02',
        dateText: '2 ноября 2026',
        text: 'Взяли ключи всей компанией, активировались мгновенно. Однозначно хит вечеров.'
      }
    ]
  }
];

export const PROMO_CODES = {
  GAME10: {
    discountPercent: 10,
    label: 'Скидка 10% по промокоду GAME10'
  },
  START15: {
    discountPercent: 15,
    label: 'Скидка 15% по промокоду START15'
  },
  VIP20: {
    discountPercent: 20,
    label: 'Скидка 20% по промокоду VIP20'
  }
};
