# Go HTTP service (API service)

A drop-in starter for an HTTP API in Go. It ships real, runnable config plus a
minimal `example/` you can build, test, and delete once you've copied the bits
you want. Routing uses the standard library `net/http` with Go 1.22 method+path
patterns (swap in `chi` or `echo` by registering the same handlers).

## What ships

```
.gitignore                 # binaries, .env, coverage artifacts
.golangci.yml              # minimal sensible linter set
Makefile                   # build / run / test / test-race / lint / vet / fmt / tidy / clean
Dockerfile                 # multi-stage, CGO_ENABLED=0, distroless static final
go.mod                     # module github.com/you/your-service (Go 1.22, no deps)
.github/workflows/ci.yml   # go vet -> golangci-lint -> go test -race ./...
example/
  .env.example             # documented env vars
  cmd/api/main.go          # config + router + http.Server + graceful shutdown
  internal/config/         # env-driven config loader
  internal/store/          # WidgetStore interface + concurrency-safe in-memory impl
  internal/service/        # transport-agnostic logic over the store interface
  internal/handler/        # thin HTTP handlers + table-driven httptest test
```

The module has **no third-party dependencies**, so it builds with nothing but a
Go toolchain. Add `chi`/`testify`/`pgx` as you grow.

## Quick start

```bash
make run                       # go run ./example/cmd/api  (listens on :8080)
make test-race                 # go test -race ./...
make lint                      # golangci-lint run
make build                     # -> bin/api

# try it
curl localhost:8080/healthz
curl -X POST localhost:8080/widgets -d '{"id":"w1","name":"gadget"}'
curl localhost:8080/widgets/w1
```

## Scaffold your own

The example is wired under `github.com/you/your-service`. To start fresh:

```bash
mkdir my-api && cd my-api
go mod init github.com/you/my-api
go get github.com/go-chi/chi/v5            # if you want chi routing
go get github.com/stretchr/testify          # test assertions (optional)
```

Then lift `example/cmd` and `example/internal` to your repo root and fix the
import paths to your module.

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
