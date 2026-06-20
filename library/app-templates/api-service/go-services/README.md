# Go HTTP service (API service)

A starter for an HTTP API in Go, using the standard library `net/http` with `chi` (or `echo`) for routing.

## Scaffold

```bash
mkdir my-api && cd my-api
go mod init github.com/you/my-api
go get github.com/go-chi/chi/v5
go get github.com/stretchr/testify   # test assertions (optional)
```

## Recommended layout

```
cmd/api/
  main.go             # wiring: config, router, server, graceful shutdown
internal/
  handler/            # thin HTTP handlers grouped by resource
  service/            # business logic, transport-agnostic
  store/              # data access (sql/pgx), interfaces + impls
  middleware/         # auth, logging, recovery, request ID
  config/             # env-driven config loading
api/                  # OpenAPI spec / generated types (optional)
```

## Stack guidance

- **Handlers thin, services fat**: handlers parse/validate/respond, services hold logic.
- **Accept interfaces, return structs**; define store interfaces in the consumer (`service/`).
- **Context everywhere**: pass `context.Context` from the request down through service and store.
- **Explicit errors**: wrap with `fmt.Errorf("...: %w", err)`; map to status codes at the handler edge.
- **Validate input** at the boundary; decode into typed request structs and reject bad data with a uniform JSON error.
- **Config** from env (`os.Getenv` / a small loader); never hardcode secrets.
- **Graceful shutdown**: `http.Server` with `Shutdown(ctx)` on SIGINT/SIGTERM.
- **Testing**: table-driven tests + `httptest.NewServer` / `httptest.NewRecorder` for handlers.
- **Commands**: `go run ./cmd/api` · `go test ./...` · `go vet ./...` · `gofmt -l .` (or `golangci-lint run`).

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
