# Python + Typer (CLI)

A starter for a command-line tool in Python using the Typer framework.

## Scaffold

```bash
mkdir my-cli && cd my-cli
uv init && uv add typer    # or: python -m venv .venv && pip install typer
```

## Recommended layout

```
my_cli/             # package
  __main__.py       # thin entrypoint → app()
  commands/         # one module per command group
  core/             # business logic, testable without Typer
tests/              # pytest, mirrors the package
```

## Stack guidance

- **Keep commands thin**: parse/validate args in `commands/`, then call into `core/`. Logic lives in `core/` and is unit-testable without invoking Typer.
- **Args & options**: use Typer type hints for parsing; validate inputs early and raise `typer.BadParameter` for bad input.
- **Errors**: raise exceptions in `core/`; the command layer catches, prints a clear message, and exits non-zero (`typer.Exit(code=1)`).
- **Output**: use Rich for human-readable output; support `--json` for machine-readable output where it makes sense.
- **Testing**: unit-test `core/` directly; use Typer's `CliRunner` for command integration tests.
- **Commands**: `uv run my-cli` · `pytest` · `ruff check .` · `ruff format .`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
