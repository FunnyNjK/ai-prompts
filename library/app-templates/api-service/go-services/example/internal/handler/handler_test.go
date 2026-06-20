package handler_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/you/your-service/example/internal/handler"
	"github.com/you/your-service/example/internal/service"
	"github.com/you/your-service/example/internal/store"
)

// newServer wires the real service over an in-memory store, seeded with the
// given widgets, and returns a configured ServeMux.
func newServer(t *testing.T, seed ...store.Widget) http.Handler {
	t.Helper()
	st := store.NewMemoryStore()
	for _, w := range seed {
		if err := st.Create(context.Background(), w); err != nil {
			t.Fatalf("seed: %v", err)
		}
	}
	mux := http.NewServeMux()
	handler.NewWidget(service.New(st)).Routes(mux)
	return mux
}

func TestGetWidget(t *testing.T) {
	tests := []struct {
		name       string
		path       string
		wantStatus int
		wantName   string
	}{
		{name: "found", path: "/widgets/w1", wantStatus: http.StatusOK, wantName: "gadget"},
		{name: "not found", path: "/widgets/missing", wantStatus: http.StatusNotFound},
	}

	srv := newServer(t, store.Widget{ID: "w1", Name: "gadget"})

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, tc.path, nil)
			rec := httptest.NewRecorder()
			srv.ServeHTTP(rec, req)

			if rec.Code != tc.wantStatus {
				t.Fatalf("status: got %d, want %d", rec.Code, tc.wantStatus)
			}
			if tc.wantName != "" {
				var got store.Widget
				if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
					t.Fatalf("decode: %v", err)
				}
				if got.Name != tc.wantName {
					t.Errorf("name: got %q, want %q", got.Name, tc.wantName)
				}
			}
		})
	}
}

func TestCreateWidget(t *testing.T) {
	tests := []struct {
		name       string
		body       string
		wantStatus int
	}{
		{name: "created", body: `{"id":"w2","name":"sprocket"}`, wantStatus: http.StatusCreated},
		{name: "missing name", body: `{"id":"w3"}`, wantStatus: http.StatusBadRequest},
		{name: "bad json", body: `{`, wantStatus: http.StatusBadRequest},
		{name: "unknown field", body: `{"id":"w4","name":"x","color":"red"}`, wantStatus: http.StatusBadRequest},
	}

	srv := newServer(t)

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "/widgets", strings.NewReader(tc.body))
			rec := httptest.NewRecorder()
			srv.ServeHTTP(rec, req)

			if rec.Code != tc.wantStatus {
				t.Fatalf("status: got %d, want %d (body=%s)", rec.Code, tc.wantStatus, rec.Body.String())
			}
		})
	}
}

func TestHealthz(t *testing.T) {
	srv := newServer(t)
	req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status: got %d, want %d", rec.Code, http.StatusOK)
	}
}
