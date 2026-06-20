"""Business logic, framework-agnostic — no Typer imports here.

Functions in core/ are pure and unit-testable without invoking the CLI.
"""


def build_greeting(name: str, *, shout: bool = False) -> str:
    """Return a greeting for the given name.

    Args:
        name: The name to greet; surrounding whitespace is trimmed.
        shout: If True, upper-case the result.
    """
    message = f"Hello, {name.strip()}!"
    return message.upper() if shout else message
