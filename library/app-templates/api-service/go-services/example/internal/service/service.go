// Package service holds transport-agnostic business logic. It depends on the
// store interface, not a concrete implementation.
package service

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/you/your-service/example/internal/store"
)

// ErrNotFound signals a missing widget to the transport layer.
var ErrNotFound = errors.New("service: widget not found")

// ErrInvalidInput signals validation failure to the transport layer.
var ErrInvalidInput = errors.New("service: invalid input")

// WidgetService implements widget business logic over a store.
type WidgetService struct {
	store store.WidgetStore
}

// New constructs a WidgetService. It accepts the store interface so callers
// can inject any implementation (in-memory, sql, mock).
func New(s store.WidgetStore) *WidgetService {
	return &WidgetService{store: s}
}

// Get returns a widget by id, translating store errors to service errors.
func (s *WidgetService) Get(ctx context.Context, id string) (store.Widget, error) {
	if strings.TrimSpace(id) == "" {
		return store.Widget{}, fmt.Errorf("%w: id is required", ErrInvalidInput)
	}
	w, err := s.store.Get(ctx, id)
	if errors.Is(err, store.ErrNotFound) {
		return store.Widget{}, fmt.Errorf("%w: %s", ErrNotFound, id)
	}
	if err != nil {
		return store.Widget{}, fmt.Errorf("get widget %s: %w", id, err)
	}
	return w, nil
}

// Create validates and persists a widget.
func (s *WidgetService) Create(ctx context.Context, w store.Widget) error {
	if strings.TrimSpace(w.ID) == "" {
		return fmt.Errorf("%w: id is required", ErrInvalidInput)
	}
	if strings.TrimSpace(w.Name) == "" {
		return fmt.Errorf("%w: name is required", ErrInvalidInput)
	}
	if err := s.store.Create(ctx, w); err != nil {
		return fmt.Errorf("create widget %s: %w", w.ID, err)
	}
	return nil
}
