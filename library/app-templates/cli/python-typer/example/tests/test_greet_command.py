"""Integration test for the `greet` command via Typer's CliRunner."""

from typer.testing import CliRunner

from my_cli.__main__ import app

runner = CliRunner()


def test_greet_prints_greeting() -> None:
    result = runner.invoke(app, ["greet", "Ada"])
    assert result.exit_code == 0
    assert result.stdout.strip() == "Hello, Ada!"


def test_greet_shout_uppercases() -> None:
    result = runner.invoke(app, ["greet", "Ada", "--shout"])
    assert result.exit_code == 0
    assert result.stdout.strip() == "HELLO, ADA!"


def test_greet_blank_name_exits_non_zero() -> None:
    result = runner.invoke(app, ["greet", "   "])
    assert result.exit_code != 0
