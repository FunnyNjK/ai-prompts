// Package store defines the persistence interface consumed by the service
// layer and ships an in-memory implementation for local dev and tests.
package store

import (
	"context"
	"errors"
	"sync"
)

// ErrNotFound is returned when a widget does not exist.
var ErrNotFound = errors.New("store: not found")

// Widget is the domain entity persisted by the store.
type Widget struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

// WidgetStore is the persistence contract. It is defined here but consumed by
// the service layer ("accept interfaces"); swap the in-memory impl for a
// database-backed one (sql/pgx) without touching service or handler code.
type WidgetStore interface {
	Get(ctx context.Context, id string) (Widget, error)
	Create(ctx context.Context, w Widget) error
}

// MemoryStore is a concurrency-safe in-memory WidgetStore.
type MemoryStore struct {
	mu      sync.RWMutex
	widgets map[string]Widget
}

// NewMemoryStore returns an empty in-memory store.
func NewMemoryStore() *MemoryStore {
	return &MemoryStore{widgets: make(map[string]Widget)}
}

// Get returns the widget with the given id, or ErrNotFound.
func (s *MemoryStore) Get(_ context.Context, id string) (Widget, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	w, ok := s.widgets[id]
	if !ok {
		return Widget{}, ErrNotFound
	}
	return w, nil
}

// Create stores a widget.
func (s *MemoryStore) Create(_ context.Context, w Widget) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.widgets[w.ID] = w
	return nil
}
