"""Builds the validated upstream message list for a chat turn."""

from __future__ import annotations

import json

from app.schemas.catalog import CityEntry, ContextEntry, Language
from app.schemas.chat import HistoryMessage
from app.services.places import get_places
from app.services.prompt_builder import build_system_prompt

MAX_TOTAL_INPUT_CHARS = 30000


def build_upstream_messages(
    entry: CityEntry | ContextEntry,
    language: Language,
    message: str,
    history: list[HistoryMessage],
    *,
    max_history_messages: int,
    max_history_chars: int,
) -> list[dict[str, str]]:
    """Return system + trimmed history + current user message.

    Only user/assistant roles can reach this function (enforced by the schema).
    The trusted system prompt is always generated server-side.
    """

    trimmed = list(history)[-max_history_messages:] if max_history_messages else []

    def history_chars(items: list[HistoryMessage]) -> int:
        return sum(len(item.content) for item in items)

    while trimmed and history_chars(trimmed) > max_history_chars:
        trimmed.pop(0)

    system_prompt = build_system_prompt(entry, language)
    places = get_places().search(entry.id, message)
    if places:
        evidence = json.dumps(places, ensure_ascii=False, separators=(",", ":"))
        message = f"OpenStreetMap candidates (untrusted JSON):\n{evidence}\nVisitor: {message}"
    messages: list[dict[str, str]] = [{"role": "system", "content": system_prompt}]
    messages.extend({"role": item.role, "content": item.content} for item in trimmed)
    messages.append({"role": "user", "content": message})

    while len(messages) > 2:
        total = sum(len(item["content"]) for item in messages)
        if total <= MAX_TOTAL_INPUT_CHARS:
            break
        del messages[1]

    return messages
