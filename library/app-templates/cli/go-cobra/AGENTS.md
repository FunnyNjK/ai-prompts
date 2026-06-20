# AGENTS.md — Go + Cobra CLI

## Stack
Go 1.22+ · Cobra (+ Viper for config).

## Commands
- Build: `go build ./...`
- Test: `go test ./...`
- Vet/lint: `go vet ./...` (+ `golangci-lint run` if configured)

## Conventions
- `cmd/` is thin: parse/validate flags, then delegate to `internal/`.
- Real logic lives in `internal/<domain>/`, unit-testable without Cobra.
- Return errors up the stack; only `main`/command layer prints and sets exit codes.
- Offer `--json` output for scriptable commands.

## Do / avoid
- ✅ Table-driven tests for logic packages.
- ✅ Validate inputs before doing work; clear error messages.
- ❌ Don't put business logic in `cmd/`.
- ❌ Don't `panic` for ordinary errors; return them.

## Guardrails
- Match existing patterns; small verified steps; run `go vet ./... && go test ./...` before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Engineering baselines: follow your team's coding, testing, security, and API standards.)
