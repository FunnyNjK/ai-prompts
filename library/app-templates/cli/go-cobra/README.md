# Go + Cobra (CLI)

A starter for a command-line tool in Go using the Cobra framework.

## Scaffold

```bash
mkdir my-cli && cd my-cli && go mod init github.com/you/my-cli
go install github.com/spf13/cobra-cli@latest
cobra-cli init
```

## Recommended layout

```
cmd/                # one file per command (root.go, plus subcommands)
internal/           # private packages — the real logic
  <domain>/         # business logic, testable without the CLI
main.go             # thin entrypoint → cmd.Execute()
```

## Stack guidance

- **Keep `cmd/` thin**: parse flags, then call into `internal/`. Logic lives in `internal/` and is unit-testable without invoking Cobra.
- **Flags & config**: Cobra + Viper for flags/env/config files; validate inputs early.
- **Errors**: return errors up to `main`; print user-friendly messages, exit non-zero on failure.
- **Output**: support `--json` for machine-readable output where it makes sense.
- **Testing**: table-driven tests in `internal/`; integration tests that execute commands via `cmd`.
- **Commands**: `go build ./...` · `go test ./...` · `go vet ./...`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
