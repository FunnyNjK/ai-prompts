"""Business logic, framework-agnostic — no FastAPI imports here."""


def build_greeting(name: str) -> str:
    """Return a greeting for the given name."""
    return f"Hello, {name.strip()}!"
