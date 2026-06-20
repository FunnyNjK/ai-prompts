from fastapi import FastAPI

from app.api.greetings import router as greetings_router
from app.core.config import get_settings


def create_app() -> FastAPI:
    """App factory: build and wire the FastAPI application."""
    settings = get_settings()
    app = FastAPI(title=settings.app_name, debug=settings.debug)

    @app.get("/health", tags=["health"])
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(greetings_router)
    return app


app = create_app()
