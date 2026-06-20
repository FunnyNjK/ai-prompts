# Python + Typer (CLI)

A starter for a command-line tool in Python using the Typer framework. This is
a real drop-in: `pyproject.toml`, CI, and a minimal working example ship in the
folder — copy it, rename `my_cli`, and build from there.

## What ships

```
pyproject.toml              # deps + [project.scripts] entry point + ruff/pytest config
.gitignore                  # Python/uv ignores
.github/workflows/ci.yml    # ruff → pytest, matrix on Python 3.11 / 3.12
README.md  AGENTS.md
example/
  my_cli/
    __main__.py             # thin entrypoint → app()
    commands/greet.py       # one command, delegates to core/
    core/greeting.py        # business logic, testable without Typer
  tests/
    test_greet_command.py   # CliRunner integration test
    test_greeting_core.py   # unit test of the core function
```

Typer bundles **Rich** as a dependency, so colored help and tracebacks work out
of the box — no separate `rich` install needed.

## Use it

```bash
uv sync --dev          # create the venv and install typer + dev tools
uv run my-cli greet Ada
uv run pytest
uv run ruff check .
```

`uv run my-cli` works because `pyproject.toml` declares a `[project.scripts]`
entry point (`my-cli = "my_cli.__main__:app"`). **Without that section there is
no `my-cli` executable** and the command above fails — keep it when you rename
the package.

## Scaffold from scratch

If you'd rather start empty instead of copying `example/`:

```bash
uv init my-cli && cd my-cli
uv add typer
uv add --dev pytest ruff
# then add a [project.scripts] entry point pointing at your app object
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
- **Output**: Typer ships Rich, so use it for human-readable output; support `--json` for machine-readable output where it makes sense.
- **Testing**: unit-test `core/` directly; use Typer's `CliRunner` for command integration tests.
- **Commands**: `uv run my-cli` · `uv run pytest` · `uv run ruff check .` · `uv run ruff format .`.

## Packaging

Build a wheel and sdist with uv (uses the Hatchling backend declared in
`pyproject.toml`):

```bash
uv build                       # → dist/my_cli-0.1.0-py3-none-any.whl + .tar.gz
uv tool install dist/my_cli-0.1.0-py3-none-any.whl   # installs the `my-cli` command
```

The `[project.scripts]` entry point becomes the installed console script, so
after install `my-cli greet Ada` works without `uv run`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
