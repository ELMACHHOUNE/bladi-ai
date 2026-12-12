import { useCallback, useEffect, useRef, useState } from "react";

interface UseSpeechSynthesisOptions {
  lang?: string;
  onStart?: () => void;
  onEnd?: () => void;
}

interface UseSpeechSynthesisReturn {
  supported: boolean;
  speaking: boolean;
  paused: boolean;
  speak: (text: string) => void;
  pause: () => void;
  resume: () => void;
  cancel: () => void;
}

const MAX_CHUNK = 220;

/**
 * Split a long answer into speakable chunks. Some browsers silently cut off a
 * single long utterance, so the guide speaks sentence-sized pieces instead.
 */
export function chunkSpeech(text: string, maxLength = MAX_CHUNK): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];

  const sentences = normalized.match(/[^.!?؟…]+[.!?؟…]*\s*/g) ?? [normalized];
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    const next = `${current}${sentence}`.trim();
    if (next.length <= maxLength) {
      current = next;
      continue;
    }

    if (current) chunks.push(current.trim());
    if (sentence.length <= maxLength) {
      current = sentence.trim();
      continue;
    }

    let rest = sentence.trim();
    while (rest.length > maxLength) {
      const slice = rest.slice(0, maxLength);
      const breakAt = Math.max(slice.lastIndexOf(" "), slice.lastIndexOf("،"));
      const cut = breakAt > maxLength * 0.4 ? breakAt : maxLength;
      chunks.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    current = rest;
  }

  if (current) chunks.push(current.trim());
  return chunks.filter(Boolean);
}

export function useSpeechSynthesis(
  options: UseSpeechSynthesisOptions = {},
): UseSpeechSynthesisReturn {
  const { lang = "en-US", onStart, onEnd } = options;

  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);

  const callbacksRef = useRef({ onStart, onEnd });
  const generationRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    callbacksRef.current = { onStart, onEnd };
  }, [onStart, onEnd]);

  useEffect(() => {
    mountedRef.current = true;
    const synthesis = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    setSupported(Boolean(synthesis));
    return () => {
      mountedRef.current = false;
      synthesis?.cancel();
    };
  }, []);

  const pickVoice = useCallback(
    (available: SpeechSynthesisVoice[]) =>
      available.find((voice) => voice.lang === lang && voice.localService) ??
      available.find((voice) => voice.lang.toLowerCase() === lang.toLowerCase()) ??
      available.find((voice) => voice.lang.startsWith(lang.split("-")[0] ?? "")) ??
      available.find((voice) => voice.default) ??
      null,
    [lang],
  );

  const cancel = useCallback(() => {
    generationRef.current += 1;
    if (typeof window === "undefined") return;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setPaused(false);
  }, []);

  const pause = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.pause();
    setPaused(true);
  }, []);

  const resume = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.resume();
    setPaused(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;
      const chunks = chunkSpeech(text);
      if (chunks.length === 0) return;

      window.speechSynthesis.cancel();
      const generation = generationRef.current + 1;
      generationRef.current = generation;
      setSpeaking(true);
      setPaused(false);
      callbacksRef.current.onStart?.();

      const speakAt = (index: number) => {
        if (!mountedRef.current || generation !== generationRef.current) return;
        const chunk = chunks[index];
        if (!chunk) {
          setSpeaking(false);
          setPaused(false);
          callbacksRef.current.onEnd?.();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunk);
        utterance.lang = lang;
        utterance.rate = 0.95;
        utterance.pitch = 0.98;

        const voice = pickVoice(window.speechSynthesis.getVoices());
        if (voice) utterance.voice = voice;

        utterance.onend = () => speakAt(index + 1);
        utterance.onerror = (event) => {
          // "interrupted" / "canceled" are expected when we replace an answer.
          if (event.error === "interrupted" || event.error === "canceled") return;
          speakAt(index + 1);
        };

        window.speechSynthesis.speak(utterance);
      };

      speakAt(0);
    },
    [lang, pickVoice],
  );

  return { supported, speaking, paused, speak, pause, resume, cancel };
}
