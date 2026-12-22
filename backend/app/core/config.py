"""Typed application configuration loaded from environment variables."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Runtime settings for IA BLADI.

    Values come from ``backend/.env`` (or real process environment variables,
    which take precedence). No secret is ever sent to the browser.
    """

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    openrouter_api_key: str = Field(default="", repr=False)
    openrouter_fallback_keys: str = Field(default="", repr=False)
    openrouter_model: str = ""
    web_search_enabled: bool = True
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    app_name: str = "IA BLADI"
    app_url: str = "https://iabladi.ma"
    allowed_origins: str = (
        "https://iabladi.ma,https://www.iabladi.ma,https://bladi-ai.vercel.app,"
        "http://localhost:5173,http://127.0.0.1:5173"
    )
    allowed_origin_regex: str = ""

    max_output_tokens: int = Field(default=700, ge=64, le=4000)
    max_message_chars: int = Field(default=1500, ge=1, le=8000)
    max_history_messages: int = Field(default=10, ge=0, le=40)
    max_history_chars: int = Field(default=6000, ge=0, le=40000)
    request_timeout_seconds: float = Field(default=60.0, ge=5.0, le=300.0)
    chat_rate_limit: str = "12/minute"

    mock_llm: bool = False
    azure_speech_key: str = Field(default="", repr=False)
    azure_speech_region: str = Field(default="", pattern=r"^[a-z0-9]*$")
    trust_proxy_headers: bool = False

    @property
    def neural_speech(self) -> bool:
        return bool(
            self.azure_speech_key.strip() and self.azure_speech_region and not self.mock_llm
        )

    @field_validator("openrouter_base_url", "app_url")
    @classmethod
    def _strip_trailing_slash(cls, value: str) -> str:
        return value.strip().rstrip("/")

    @property
    def allowed_origins_list(self) -> list[str]:
        origins: list[str] = []
        for origin in self.allowed_origins.split(","):
            cleaned = origin.strip().rstrip("/")
            if cleaned and cleaned not in origins:
                origins.append(cleaned)
        return origins

    @property
    def allowed_origin_regex_value(self) -> str | None:
        pattern = self.allowed_origin_regex.strip()
        return pattern or None

    @property
    def openrouter_keys(self) -> tuple[str, ...]:
        keys = [self.openrouter_api_key, *self.openrouter_fallback_keys.split(",")]
        return tuple(dict.fromkeys(key.strip() for key in keys if key.strip()))

    @property
    def has_openrouter_credentials(self) -> bool:
        return bool(self.openrouter_keys and self.openrouter_model.strip())

    @property
    def runtime_mode(self) -> str:
        if self.mock_llm:
            return "mock"
        if not self.has_openrouter_credentials:
            return "unconfigured"
        return "live"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
