# AGENTS.md — Python + Typer CLI

## Stack
Python 3.12+ · Typer · uv (deps/venv) · pytest.

## Commands
- Run: `uv run my-cli`
- Test: `pytest`
- Lint/format: `ruff check .` · `ruff format .`

## Conventions
- `commands/` is thin: parse/validate args, then delegate to `core/`.
- Real logic lives in `core/`, unit-testable without Typer.
- Use Typer type hints to parse and validate; raise `typer.BadParameter` for bad input.
- Use Rich for output; offer `--json` for scriptable commands.

## Do / avoid
- ✅ Unit-test `core/` directly; use Typer's `CliRunner` for command tests.
- ✅ Validate inputs before doing work; clear error messages.
- ❌ Don't put business logic in `commands/`.
- ❌ Don't print stack traces for ordinary errors; catch and exit non-zero.

## Guardrails
- Match existing patterns; small verified steps; run `ruff check . && pytest` before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Baselines: `library/shared/standards/`. Review subagents/commands: `library/tools/`.)
