// Package handler holds thin HTTP handlers. Handlers parse and validate input,
// delegate to the service, and map errors to status codes — no business logic.
package handler

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"

	"github.com/you/your-service/example/internal/service"
	"github.com/you/your-service/example/internal/store"
)

// WidgetService is the behavior the handler needs from the service layer.
type WidgetService interface {
	Get(ctx context.Context, id string) (store.Widget, error)
	Create(ctx context.Context, w store.Widget) error
}

// Widget wires HTTP routes to a WidgetService.
type Widget struct {
	svc WidgetService
}

// NewWidget constructs the widget handler.
func NewWidget(svc WidgetService) *Widget {
	return &Widget{svc: svc}
}

// Routes registers widget routes on a ServeMux using Go 1.22 method+path
// patterns. Swap for chi/echo by registering the same handlers.
func (h *Widget) Routes(mux *http.ServeMux) {
	mux.HandleFunc("GET /healthz", h.health)
	mux.HandleFunc("GET /widgets/{id}", h.get)
	mux.HandleFunc("POST /widgets", h.create)
}

func (h *Widget) health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (h *Widget) get(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	wgt, err := h.svc.Get(r.Context(), id)
	switch {
	case errors.Is(err, service.ErrInvalidInput):
		writeError(w, http.StatusBadRequest, "invalid id")
	case errors.Is(err, service.ErrNotFound):
		writeError(w, http.StatusNotFound, "widget not found")
	case err != nil:
		writeError(w, http.StatusInternalServerError, "internal error")
	default:
		writeJSON(w, http.StatusOK, wgt)
	}
}

func (h *Widget) create(w http.ResponseWriter, r *http.Request) {
	var req store.Widget
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}

	switch err := h.svc.Create(r.Context(), req); {
	case errors.Is(err, service.ErrInvalidInput):
		writeError(w, http.StatusBadRequest, "id and name are required")
	case err != nil:
		writeError(w, http.StatusInternalServerError, "internal error")
	default:
		writeJSON(w, http.StatusCreated, req)
	}
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}
