package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

type Server struct {
	store *Store
}

func NewServer(store *Store) *Server {
	return &Server{store: store}
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func (s *Server) handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok", "service": "gameshop-backend"})
}

func (s *Server) handleListProducts(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	var genres []string
	if rawGenre := strings.TrimSpace(q.Get("genre")); rawGenre != "" {
		genres = strings.Split(rawGenre, ",")
	}

	var minPrice *int
	if rawMin := strings.TrimSpace(q.Get("minPrice")); rawMin != "" {
		if v, err := strconv.Atoi(rawMin); err == nil {
			minPrice = &v
		}
	}

	var maxPrice *int
	if rawMax := strings.TrimSpace(q.Get("maxPrice")); rawMax != "" {
		if v, err := strconv.Atoi(rawMax); err == nil {
			maxPrice = &v
		}
	}

	filter := ProductFilter{
		Query:        q.Get("q"),
		Genres:       genres,
		MinPrice:     minPrice,
		MaxPrice:     maxPrice,
		InStockOnly:  q.Get("inStock") == "true",
		DiscountOnly: q.Get("discountOnly") == "true",
	}

	writeJSON(w, http.StatusOK, s.store.ListProducts(filter))
}

func (s *Server) handleGetProduct(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	product, ok := s.store.GetProductByID(id)
	if !ok {
		writeError(w, http.StatusNotFound, "Товар не найден")
		return
	}
	writeJSON(w, http.StatusOK, product)
}

func (s *Server) handleValidatePromo(w http.ResponseWriter, r *http.Request) {
	var req PromoValidateRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Некорректный формат JSON")
		return
	}
	res := s.store.ValidatePromo(req.Code, req.Subtotal)
	writeJSON(w, http.StatusOK, res)
}

func (s *Server) handleListOrders(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, s.store.ListOrders())
}

func (s *Server) handleCreateOrder(w http.ResponseWriter, r *http.Request) {
	var req CreateOrderRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Некорректный формат JSON")
		return
	}
	order, err := s.store.CreateOrder(req)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, order)
}

func (s *Server) handleCreateFeedback(w http.ResponseWriter, r *http.Request) {
	var req FeedbackRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Некорректный формат JSON")
		return
	}
	entry, err := s.store.CreateFeedback(req)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, entry)
}
