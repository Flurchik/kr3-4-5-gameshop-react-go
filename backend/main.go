package main

import (
	"log"
	"net/http"
	"os"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	store := NewStore()
	srv := NewServer(store)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", srv.handleHealth)
	mux.HandleFunc("GET /api/products", srv.handleListProducts)
	mux.HandleFunc("GET /api/products/{id}", srv.handleGetProduct)
	mux.HandleFunc("POST /api/promo/validate", srv.handleValidatePromo)
	mux.HandleFunc("GET /api/orders", srv.handleListOrders)
	mux.HandleFunc("POST /api/orders", srv.handleCreateOrder)
	mux.HandleFunc("POST /api/feedback", srv.handleCreateFeedback)

	log.Printf("GameShop Go API listening on http://localhost:%s", port)
	if err := http.ListenAndServe(":"+port, withCORS(mux)); err != nil {
		log.Fatal(err)
	}
}
