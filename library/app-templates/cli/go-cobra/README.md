# Go + Cobra (CLI)

A starter for a command-line tool in Go using the Cobra framework. This is a
**real droppable starter**: working config plus a minimal, idiomatic example you
can build and run.

## What ships

```
.gitignore                     # ignores built binary + dist/
.golangci.yml                  # minimal golangci-lint config
.goreleaser.yml                # cross-platform release stub (linux/darwin/windows)
Makefile                       # build / test / lint / vet / fmt / tidy / clean
.github/workflows/ci.yml       # go vet → go test → build matrix (linux/macos/windows)
AGENTS.md                      # AI tool context — copy to your repo root
example/                       # minimal, buildable Cobra app (its own Go module)
  main.go                      # thin entrypoint → cmd.Execute()
  cmd/root.go                  # root command + version wiring
  cmd/greet.go                 # `greet` subcommand: parses --name, supports --json
  internal/greeter/greeter.go  # the real logic, testable without Cobra
  internal/greeter/greeter_test.go  # table-driven unit test
```

## Try the example

```bash
cd example
go mod tidy
go test ./...
go run . greet --name Ada           # Hello, Ada!
go run . greet --name Ada --json    # {"greeting":"Hello, Ada!"}
```

The example is a self-contained module (`github.com/you/my-cli`). Rename the
module path (`go mod edit -module github.com/you/<your-cli>`) and update the
imports, then move the files to your repo root.

## Scaffold from scratch

```bash
mkdir my-cli && cd my-cli && go mod init github.com/you/my-cli
go install github.com/spf13/cobra-cli@latest
cobra-cli init
```

> **`cobra-cli` needs author/license config.** It reads `~/.cobra.yaml` (or
> `--author` / `--license` flags) to stamp generated files. Set it up first:
> ```yaml
> # ~/.cobra.yaml
> author: Your Name <you@example.com>
> license: MIT
> useViper: true
> ```

> **Viper is an implied dependency** once you add config files / env binding.
> It isn't pulled in by the minimal example, so add it explicitly when needed:
> ```bash
> go get github.com/spf13/viper
> ```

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
- **Errors**: use `RunE` and return errors up to `main`; print user-friendly messages, exit non-zero on failure.
- **Output**: support `--json` for machine-readable output where it makes sense (see `cmd/greet.go`).
- **Testing**: table-driven tests in `internal/`; integration tests that execute commands via `cmd`.
- **Commands**: `make build` · `make test` · `make lint` (or `go build ./...` · `go test ./...` · `go vet ./...`).

## Release

`.goreleaser.yml` builds cross-platform archives. Dry-run locally:

```bash
goreleaser release --snapshot --clean
```

Version/commit/date are injected via `-ldflags` into `main` and surfaced by
`my-cli --version`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
