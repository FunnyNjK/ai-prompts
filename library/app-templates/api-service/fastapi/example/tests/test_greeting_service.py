from app.services.greeting import build_greeting


def test_build_greeting() -> None:
    assert build_greeting("Ada") == "Hello, Ada!"


def test_build_greeting_strips_whitespace() -> None:
    assert build_greeting("  Ada  ") == "Hello, Ada!"
