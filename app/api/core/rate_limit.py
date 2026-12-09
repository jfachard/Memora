"""Simple in-process sliding-window rate limiter (no Redis required)."""

from __future__ import annotations

import time
from collections import defaultdict

from fastapi import HTTPException, Request, status


class SlidingWindowLimiter:
    def __init__(self, limit: int, window_seconds: int) -> None:
        self.limit = limit
        self.window = window_seconds
        self._hits: dict[str, list[float]] = defaultdict(list)

    def hit(self, key: str) -> None:
        now = time.monotonic()
        bucket = [t for t in self._hits[key] if now - t < self.window]
        if len(bucket) >= self.limit:
            self._hits[key] = bucket
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Try again later.",
            )
        bucket.append(now)
        self._hits[key] = bucket


auth_limiter = SlidingWindowLimiter(limit=20, window_seconds=60)
upload_limiter = SlidingWindowLimiter(limit=30, window_seconds=60)


def client_key(request: Request, suffix: str = "") -> str:
    forwarded = request.headers.get("x-forwarded-for")
    ip = forwarded.split(",")[0].strip() if forwarded else (
        request.client.host if request.client else "unknown"
    )
    return f"{ip}:{suffix}" if suffix else ip


def enforce_auth_rate_limit(request: Request) -> None:
    auth_limiter.hit(client_key(request, "auth"))


def enforce_upload_rate_limit(request: Request) -> None:
    upload_limiter.hit(client_key(request, "upload"))
