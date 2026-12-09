"""Request/response schemas for the chat endpoint."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

Language = Literal["en", "fr", "ar", "darija"]
HistoryRole = Literal["user", "assistant"]


class HistoryMessage(BaseModel):
    """A single prior turn. System/developer/tool roles are rejected."""

    model_config = ConfigDict(extra="forbid")

    role: HistoryRole
    content: str = Field(min_length=1, max_length=8000)


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    city_id: str = Field(min_length=1, max_length=64)
    language: Language
    message: str = Field(min_length=1, max_length=8000)
    history: list[HistoryMessage] = Field(default_factory=list, max_length=40)

    @field_validator("city_id", "message")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("must not be blank")
        return stripped

    @model_validator(mode="after")
    def _history_budget(self) -> ChatRequest:
        total_chars = sum(len(item.content) for item in self.history)
        if total_chars > 40000:
            raise ValueError("history is too large")
        return self


class ChatCompletionMetadata(BaseModel):
    model_config = ConfigDict(extra="ignore")

    model: str | None = None
    finish_reason: str | None = None
    usage: dict[str, int | float] | None = None
    elapsed_ms: int | None = None


class ChatResponse(BaseModel):
    reply: str
    city_id: str
    language: Language
    metadata: ChatCompletionMetadata = Field(default_factory=ChatCompletionMetadata)
