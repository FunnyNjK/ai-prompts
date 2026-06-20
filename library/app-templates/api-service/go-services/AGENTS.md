# AGENTS.md — Go HTTP service

## Stack
Go 1.22+ · `net/http` + chi (or echo) · `database/sql`/pgx · standard `testing`.

## Commands
- Run: `go run ./cmd/api`
- Test: `go test ./...` (race: `go test -race ./...`)
- Vet/format: `go vet ./...` · `gofmt -l .` (or `golangci-lint run`)

## Conventions
- Thin handlers (`internal/handler/`), fat services (`internal/service/`); keep logic out of HTTP handlers.
- Accept interfaces, return structs; define store interfaces where they're consumed.
- Pass `context.Context` from the request down through service and store calls.
- Wrap errors with `%w`; map to HTTP status codes only at the handler edge.
- Decode into typed request structs and validate at the boundary; return a uniform JSON error body.
- Config from env; secrets never in code. Graceful shutdown via `server.Shutdown(ctx)`.

## Do / avoid
- ✅ Use parameterized queries (`$1`, `?`); never string-concat SQL.
- ✅ Check and handle every returned `error`; authenticate then authorize, deny by default.
- ✅ Table-driven tests with `httptest` for handlers.
- ❌ Don't ignore errors (`_ = err`) or `panic` in request paths.
- ❌ Don't log secrets/PII or leak internal errors to clients.

## Guardrails
- Match existing patterns; small verified steps; run `go vet` + `go test ./...` before done.
- Don't add modules without flagging them. Don't commit/push unless asked.

(Baselines: `library/shared/standards/` — especially api- and security-standards. Review subagents/commands: `library/tools/`.)
