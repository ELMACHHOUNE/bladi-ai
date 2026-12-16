"""Optional neural narration for the immersive guide."""

from html import escape
from typing import Literal

import httpx
from fastapi import APIRouter, Request, Response
from pydantic import BaseModel, Field

from app.core.ratelimit import limiter

router = APIRouter(tags=["speech"])
VOICES: dict[Literal["male", "female"], dict[Literal["ar-MA", "fr-FR", "en-US"], str]] = {
    "male": {
        "ar-MA": "ar-MA-JamalNeural",
        "fr-FR": "fr-FR-LucienMultilingualNeural",
        "en-US": "en-US-AndrewMultilingualNeural",
    },
    "female": {
        "ar-MA": "ar-MA-MounaNeural",
        "fr-FR": "fr-FR-VivienneMultilingualNeural",
        "en-US": "en-US-AmandaMultilingualNeural",
    },
}


class Narration(BaseModel):
    lang: Literal["ar-MA", "fr-FR", "en-US"]
    text: str = Field(min_length=1, max_length=4000)
    voice: Literal["male", "female"] = "male"


@router.post("/speech")
@limiter.limit("6/minute")
async def narrate(request: Request, payload: Narration) -> Response:
    settings = request.app.state.settings
    if not settings.neural_speech:
        return Response(status_code=503)

    region = settings.azure_speech_region
    ssml = (
        '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" '
        f'xml:lang="{payload.lang}"><voice name="{VOICES[payload.voice][payload.lang]}">'
        f'<prosody rate="-4%" pitch="-1%">{escape(payload.text)}</prosody></voice></speak>'
    )
    try:
        audio = await request.app.state.http_client.post(
            f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1",
            headers={
                "Ocp-Apim-Subscription-Key": settings.azure_speech_key,
                "Content-Type": "application/ssml+xml",
                "X-Microsoft-OutputFormat": "audio-24khz-160kbitrate-mono-mp3",
            },
            content=ssml.encode(),
            timeout=10,
        )
        audio.raise_for_status()
    except httpx.HTTPError:
        return Response(status_code=502)
    return Response(audio.content, media_type="audio/mpeg", headers={"Cache-Control": "no-store"})
