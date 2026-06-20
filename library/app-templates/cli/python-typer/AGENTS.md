# AGENTS.md — Python + Typer CLI

## Stack
Python 3.11+ · Typer (bundles Rich) · uv (deps/venv) · pytest · ruff.

## Commands
- Run: `uv run my-cli`
- Test: `uv run pytest`
- Lint/format: `uv run ruff check .` · `uv run ruff format .`

## Conventions
- `commands/` is thin: parse/validate args, then delegate to `core/`.
- Real logic lives in `core/`, unit-testable without Typer.
- Use Typer type hints to parse and validate; raise `typer.BadParameter` for bad input.
- Typer ships Rich — use it for output; offer `--json` for scriptable commands.
- The `[project.scripts]` entry point in `pyproject.toml` (`my-cli = "my_cli.__main__:app"`)
  is what makes `uv run my-cli` work; keep it in sync if you rename the package.

## Do / avoid
- ✅ Unit-test `core/` directly; use Typer's `CliRunner` for command tests.
- ✅ Validate inputs before doing work; clear error messages.
- ❌ Don't put business logic in `commands/`.
- ❌ Don't print stack traces for ordinary errors; catch and exit non-zero.

## Guardrails
- Match existing patterns; small verified steps; run `uv run ruff check . && uv run pytest` before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Engineering baselines: follow your team's coding, testing, security, and API standards.)
