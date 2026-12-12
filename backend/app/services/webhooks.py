import threading
import time
from typing import Any

import httpx


def _post_webhook(url: str, payload: dict[str, Any]) -> None:
    try:
        with httpx.Client(timeout=5.0) as client:
            client.post(url, json=payload)
    except Exception:
        # Webhooks are best-effort and must not fail form submission.
        pass


def dispatch_webhooks(form_settings: dict[str, Any] | None, payload: dict[str, Any]) -> None:
    """Fire-and-forget HTTP POST to all enabled webhooks configured on a form."""
    webhooks = (form_settings or {}).get("webhooks") or []
    if not isinstance(webhooks, list):
        return
    for hook in webhooks:
        if not isinstance(hook, dict):
            continue
        if not hook.get("enabled", True):
            continue
        url = str(hook.get("url") or "").strip()
        if url.startswith(("http://", "https://")):
            thread = threading.Thread(target=_post_webhook, args=(url, payload), daemon=True)
            thread.start()


def test_webhook(url: str) -> dict[str, Any]:
    """Send a synchronous test payload to verify a webhook endpoint."""
    start = time.perf_counter()
    try:
        with httpx.Client(timeout=8.0) as client:
            res = client.post(
                url,
                json={
                    "event": "webhook_test",
                    "message": "Feelform webhook test delivery",
                },
            )
        elapsed_ms = round((time.perf_counter() - start) * 1000)
        return {
            "ok": 200 <= res.status_code < 300,
            "status_code": res.status_code,
            "elapsed_ms": elapsed_ms,
        }
    except httpx.HTTPError as exc:
        elapsed_ms = round((time.perf_counter() - start) * 1000)
        return {
            "ok": False,
            "status_code": None,
            "elapsed_ms": elapsed_ms,
            "error": str(exc),
        }
