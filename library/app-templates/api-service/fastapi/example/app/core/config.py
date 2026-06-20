from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings, loaded from environment / .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "FastAPI Service"
    environment: str = "local"
    debug: bool = False


@lru_cache
def get_settings() -> Settings:
    """Cached accessor so settings are parsed once per process.

    Inject with `Depends(get_settings)` in routers.
    """
    return Settings()
