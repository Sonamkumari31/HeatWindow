from urllib.parse import urlsplit
from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_prefix="HEATWINDOW_",
        extra="ignore",
    )

    app_name: str = "HeatWindow API"
    app_version: str = "0.1.0"

    environment: Literal[
        "development", "testing", "production"
    ] = "development"

    debug: bool = False

    max_request_size_bytes: int = Field(
        default=2 * 1024 * 1024,
        gt=0,
        le=10 * 1024 * 1024,
    )

    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:4173",
            "http://127.0.0.1:4173",
        ]
    )

    log_level: Literal[
        "DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"
    ] = "INFO"

    @field_validator("cors_origins")
    @classmethod
    def validate_cors_origins(cls, origins):
        for origin in origins:
            parsed = urlsplit(origin)

            if (
                parsed.scheme not in ("http", "https")
                or not parsed.hostname
                or parsed.path
                or parsed.query
                or parsed.fragment
                or parsed.username is not None
                or parsed.password is not None
                or any(char.isspace() for char in origin)
                or "*" in origin
                or "?" in origin
                or "#" in origin
            ):
                raise ValueError(
                    f"Invalid CORS origin: {origin}"
                )

            _ = parsed.port

        return origins

    @model_validator(mode="after")
    def validate_production_settings(self):
        if self.environment == "production":
            if self.debug:
                raise ValueError(
                    "Debug mode must be disabled in production"
                )

            for origin in self.cors_origins:
                if urlsplit(origin).scheme != "https":
                    raise ValueError(
                        "Production CORS origins must use HTTPS"
                    )

        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
