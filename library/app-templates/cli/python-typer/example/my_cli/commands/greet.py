"""The `greet` command: parse/validate args, then delegate to core/.

Keep this layer thin. No business logic lives here — it builds the greeting
by calling into `my_cli.core.greeting` and handles presentation/exit codes.
"""

import typer

from my_cli.core.greeting import build_greeting


def greet(
    name: str = typer.Argument(..., help="Name to greet."),
    shout: bool = typer.Option(False, "--shout", help="Upper-case the greeting."),
) -> None:
    """Print a greeting for NAME."""
    if not name.strip():
        # Validate input early; Typer renders this as a clean parameter error.
        raise typer.BadParameter("name must not be blank", param_hint="NAME")

    message = build_greeting(name, shout=shout)
    typer.echo(message)
