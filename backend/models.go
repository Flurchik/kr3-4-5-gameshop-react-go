package main

import "time"

type ProductSpec struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

type ProductReview struct {
	Author   string `json:"author"`
	Rating   int    `json:"rating"`
	Date     string `json:"date"`
	DateText string `json:"dateText"`
	Text     string `json:"text"`
}

type Product struct {
	ID              string          `json:"id"`
	SKU             string          `json:"sku"`
	Title           string          `json:"title"`
	FullTitle       string          `json:"fullTitle"`
	Genre           string          `json:"genre"`
	GenreLabel      string          `json:"genreLabel"`
	Badge           string          `json:"badge"`
	BadgeType       string          `json:"badgeType"`
	Price           int             `json:"price"`
	OldPrice        *int            `json:"oldPrice"`
	InStock         bool            `json:"inStock"`
	Rating          float64         `json:"rating"`
	ReviewsCount    int             `json:"reviewsCount"`
	Image           string          `json:"image"`
	Description     string          `json:"description"`
	FullDescription string          `json:"fullDescription"`
	Specs           []ProductSpec   `json:"specs"`
	Reviews         []ProductReview `json:"reviews"`
}

type ProductFilter struct {
	Query        string
	Genres       []string
	MinPrice     *int
	MaxPrice     *int
	InStockOnly  bool
	DiscountOnly bool
}

type PromoCode struct {
	Code            string `json:"code"`
	DiscountPercent int    `json:"discountPercent"`
	Label           string `json:"label"`
}

type PromoValidateRequest struct {
	Code     string `json:"code"`
	Subtotal int    `json:"subtotal"`
}

type PromoValidateResponse struct {
	Valid           bool   `json:"valid"`
	Code            string `json:"code"`
	DiscountPercent int    `json:"discountPercent"`
	DiscountAmount  int    `json:"discountAmount"`
	FinalTotal      int    `json:"finalTotal"`
	Message         string `json:"message"`
}

type OrderItemRequest struct {
	ID       string `json:"id"`
	Quantity int    `json:"quantity"`
}

type CreateOrderRequest struct {
	Name      string             `json:"name"`
	Email     string             `json:"email"`
	Phone     string             `json:"phone,omitempty"`
	Payment   string             `json:"payment"`
	Comment   string             `json:"comment"`
	PromoCode string             `json:"promoCode"`
	Items     []OrderItemRequest `json:"items"`
}

type OrderItemDetail struct {
	ID       string `json:"id"`
	Title    string `json:"title"`
	Price    int    `json:"price"`
	Quantity int    `json:"quantity"`
}

type Order struct {
	OrderNumber    string            `json:"orderNumber"`
	Name           string            `json:"name"`
	Email          string            `json:"email"`
	Phone          string            `json:"phone,omitempty"`
	Payment        string            `json:"payment"`
	Comment        string            `json:"comment"`
	PromoCode      string            `json:"promoCode,omitempty"`
	Subtotal       int               `json:"subtotal"`
	DiscountAmount int               `json:"discountAmount"`
	FinalTotal     int               `json:"finalTotal"`
	Items          []OrderItemDetail `json:"items"`
	CreatedAt      time.Time         `json:"createdAt"`
}

type FeedbackRequest struct {
	Name    string `json:"name"`
	Email   string `json:"email"`
	Topic   string `json:"topic"`
	Message string `json:"message"`
}

type FeedbackMessage struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Topic     string    `json:"topic"`
	Message   string    `json:"message"`
	CreatedAt time.Time `json:"createdAt"`
}
