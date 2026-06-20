"""Thin entrypoint: build the Typer app and register command groups."""

import typer

from my_cli.commands import greet

app = typer.Typer(
    name="my-cli",
    help="Example Typer CLI. Commands stay thin and delegate to core/.",
    no_args_is_help=True,
)


@app.callback()
def main() -> None:
    """Root callback.

    Declaring it keeps subcommands *named* even when there is only one — so
    `my-cli greet Ada` works (without it, Typer collapses a lone command onto
    the root and you'd call `my-cli Ada`). Add new command groups here.
    """


# Register the `greet` command as a named subcommand.
app.command()(greet.greet)


if __name__ == "__main__":
    app()
