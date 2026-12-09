"""Development-grade in-memory rate limiting keyed by client IP."""

from __future__ import annotations

from fastapi import Request
from slowapi import Limiter


def client_ip(request: Request) -> str:
    """Return the client IP.

    X-Forwarded-For is trusted only when TRUST_PROXY_HEADERS=true, because a
    client can spoof that header on a direct connection. In-memory limits are
    development-grade: multi-worker production deployments need shared storage.
    """

    from app.core.config import get_settings

    settings = get_settings()
    if settings.trust_proxy_headers:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


limiter = Limiter(key_func=client_ip, headers_enabled=True)
