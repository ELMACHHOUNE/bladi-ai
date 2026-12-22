"""Models describing the canonical IA BLADI city catalog."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

Language = Literal["en", "fr", "ar", "darija"]


class LocalizedText(BaseModel):
    model_config = ConfigDict(extra="forbid")

    en: str = Field(min_length=1, max_length=400)
    fr: str = Field(min_length=1, max_length=400)
    ar: str = Field(min_length=1, max_length=400)
    darija: str = Field(min_length=1, max_length=400)


class LocalizedList(BaseModel):
    model_config = ConfigDict(extra="forbid")

    en: list[str] = Field(min_length=1, max_length=8)
    fr: list[str] = Field(min_length=1, max_length=8)
    ar: list[str] = Field(min_length=1, max_length=8)
    darija: list[str] = Field(min_length=1, max_length=8)


class Persona(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: LocalizedText
    bio: str = Field(min_length=1, max_length=1200)
    style: str = Field(min_length=1, max_length=1200)


class SourceRef(BaseModel):
    model_config = ConfigDict(extra="forbid")

    label: str = Field(min_length=1, max_length=200)
    url: HttpUrl
    verified_at: str | None = Field(default=None, max_length=40)


class Facts(BaseModel):
    model_config = ConfigDict(extra="forbid")

    summary: str = Field(min_length=1, max_length=1200)
    history: list[str] = Field(default_factory=list, max_length=8)
    landmarks: list[str] = Field(default_factory=list, max_length=10)
    food: list[str] = Field(default_factory=list, max_length=10)
    crafts: list[str] = Field(default_factory=list, max_length=8)
    festivals: list[str] = Field(default_factory=list, max_length=8)
    tips: list[str] = Field(default_factory=list, max_length=10)


class CityEntry(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(pattern=r"^[a-z][a-z0-9_]{1,40}$")
    kind: Literal["city", "destination"] = "city"
    region: str = Field(min_length=1, max_length=120)
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    accent: str = Field(pattern=r"^#[0-9A-Fa-f]{6}$")
    featured: bool = False
    portrait: bool = False
    names: LocalizedText
    tagline: LocalizedText
    persona: Persona
    greetings: LocalizedText
    suggestions: LocalizedList
    facts: Facts
    sources: list[SourceRef] = Field(default_factory=list)
    knowledge_status: Literal["curated_verified", "curated", "unverified"] = "curated"


class ContextEntry(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(pattern=r"^[a-z][a-z0-9_]{1,40}$")
    kind: Literal["context"] = "context"
    names: LocalizedText
    tagline: LocalizedText
    persona: Persona
    greetings: LocalizedText
    suggestions: LocalizedList
    facts: Facts
    sources: list[SourceRef] = Field(default_factory=list)
    knowledge_status: Literal["curated_verified", "curated", "unverified"] = "curated"


class CatalogMeta(BaseModel):
    model_config = ConfigDict(extra="forbid")

    updated_at: str
    map_source: str
    disclosure: str


class CatalogFile(BaseModel):
    model_config = ConfigDict(extra="forbid")

    meta: CatalogMeta
    cities: list[CityEntry] = Field(min_length=1)
    contexts: dict[str, ContextEntry]


class CityCatalogResponse(BaseModel):
    meta: CatalogMeta
    cities: list[CityEntry]
    contexts: dict[str, ContextEntry]
