"""Unit tests for core logic — no Typer involved."""

from my_cli.core.greeting import build_greeting


def test_build_greeting_basic() -> None:
    assert build_greeting("Ada") == "Hello, Ada!"


def test_build_greeting_trims_whitespace() -> None:
    assert build_greeting("  Ada  ") == "Hello, Ada!"


def test_build_greeting_shout() -> None:
    assert build_greeting("Ada", shout=True) == "HELLO, ADA!"
