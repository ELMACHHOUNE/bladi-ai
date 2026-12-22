"""Application errors with safe, structured payloads."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(slots=True)
class AppError(Exception):
    """An error that is safe to expose to API clients."""

    status_code: int
    code: str
    message: str
    retryable: bool = False

    def __str__(self) -> str:  # pragma: no cover - debugging aid
        return f"{self.code}: {self.message}"


class MissingConfigurationError(AppError):
    def __init__(self) -> None:
        super().__init__(
            status_code=503,
            code="missing_configuration",
            message=(
                "The AI guide is not configured yet. Add OPENROUTER_API_KEY and "
                "OPENROUTER_MODEL to backend/.env, then restart the server."
            ),
        )


class UnknownContextError(AppError):
    def __init__(self) -> None:
        super().__init__(
            status_code=404,
            code="unknown_city",
            message="That city is not in the IA BLADI catalog.",
        )


class UpstreamError(AppError):
    """A sanitized error returned by OpenRouter or the network layer."""

    def __init__(self, code: str, message: str, status_code: int = 502) -> None:
        super().__init__(
            status_code=status_code,
            code=code,
            message=message,
            retryable=code in {"rate_limited", "upstream_unavailable", "timeout"},
        )


def _is_free_daily_quota(detail: str) -> bool:
    lowered = detail.lower()
    return "free-models-per-day" in lowered or (
        "free" in lowered and ("per day" in lowered or "daily" in lowered)
    )


def upstream_error_from_status(status_code: int, detail: str = "") -> UpstreamError:
    """Map an OpenRouter HTTP status to a friendly, credential-free error."""

    if status_code == 401:
        return UpstreamError(
            "upstream_auth_failed",
            "The AI provider rejected the server credentials. Check the API key.",
        )
    if status_code == 402:
        return UpstreamError(
            "insufficient_credits",
            "The AI provider account has insufficient credits. Ask the site owner to top up.",
        )
    if status_code == 403:
        return UpstreamError(
            "upstream_forbidden",
            "The AI provider refused this request. Check the model configuration.",
        )
    if status_code == 404:
        return UpstreamError(
            "model_unavailable",
            "The configured AI model is unavailable. Choose another model in OpenRouter.",
        )
    if status_code == 429:
        if _is_free_daily_quota(detail):
            return UpstreamError(
                "upstream_quota_exhausted",
                "The AI provider's free daily quota is used up. It resets at 00:00 UTC, "
                "or add credits to the OpenRouter account.",
                status_code=429,
            )
        return UpstreamError(
            "rate_limited",
            "Too many requests reached the AI provider. Please wait a moment and retry.",
            status_code=429,
        )
    if status_code >= 500:
        return UpstreamError(
            "upstream_unavailable",
            "The AI provider is temporarily unavailable. Please retry shortly.",
        )
    return UpstreamError(
        "upstream_error",
        "The AI provider could not complete this request. Please retry.",
    )
