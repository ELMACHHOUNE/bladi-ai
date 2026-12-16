import { useCallback, useEffect, useRef, useState } from "react";

import { fetchNarration } from "@/lib/api";
import type { VoiceGender } from "@/types";

interface UseSpeechSynthesisOptions {
  lang?: string;
  neural?: boolean;
  voiceGender?: VoiceGender;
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
    const next = `${current} ${sentence}`.trim();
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

const MALE_VOICE = /\b(male|man|david|mark|guy|ryan|george|daniel|alex|christopher|eric|roger|andrew|brian|thomas|james|william|oliver|noah|liam|jack|harry|charlie|arthur|jamal|hamed|naayf|shakir|tarik|karim|ahmed|mohamed|youssef|omar)\b/i;
const FEMALE_VOICE = /\b(female|woman|zira|susan|hazel|samantha|victoria|karen|moira|tessa|fiona|veena|hoda|salma|mouna|amal|zariyah|layla|amina|maryam|sana|reem|leila|jenny|aria|ava|emma|sonia|libby|michelle|monica|flo|sandy|shelley|grandma|callie)\b/i;

export function pickVoice(
  voices: SpeechSynthesisVoice[],
  lang: string,
  voiceGender: VoiceGender = "male",
) {
  const locale = lang.toLowerCase();
  const language = locale.split("-")[0];
  const score = (voice: SpeechSynthesisVoice) => {
    const tag = voice.lang.toLowerCase().replace("_", "-");
    if (tag.split("-")[0] !== language) return -1;
    const enhanced = /natural|neural|premium|enhanced/i.test(voice.name);
    const male = MALE_VOICE.test(voice.name);
    const female = FEMALE_VOICE.test(voice.name);
    const genderScore = voiceGender === "male" ? (male ? 2 : female ? -2 : 0) : (female ? 2 : male ? -2 : 0);
    return (tag === locale ? 4 : 0) + (enhanced ? 2 : 0) + genderScore + (voice.localService ? 0 : 1);
  };
  return voices.reduce<SpeechSynthesisVoice | null>(
    (best, voice) => score(voice) > (best ? score(best) : -1) ? voice : best,
    null,
  );
}

export function useSpeechSynthesis(
  options: UseSpeechSynthesisOptions = {},
): UseSpeechSynthesisReturn {
  const { lang = "en-US", neural = false, voiceGender = "male", onStart, onEnd } = options;

  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);

  const callbacksRef = useRef({ onStart, onEnd });
  const generationRef = useRef(0);
  const mountedRef = useRef(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const pausedRef = useRef(false);

  const releaseAudio = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    const audio = audioRef.current;
    if (!audio) return;
    audioRef.current = null;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    URL.revokeObjectURL(audio.src);
  }, []);

  useEffect(() => {
    callbacksRef.current = { onStart, onEnd };
  }, [onStart, onEnd]);

  useEffect(() => {
    setSupported(Boolean(window.speechSynthesis) || neural);
  }, [neural]);

  useEffect(() => {
    mountedRef.current = true;
    const synthesis = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    synthesis?.getVoices();
    return () => {
      mountedRef.current = false;
      generationRef.current += 1;
      releaseAudio();
      synthesis?.cancel();
    };
  }, [releaseAudio]);

  const cancel = useCallback(() => {
    generationRef.current += 1;
    releaseAudio();
    pausedRef.current = false;
    if (typeof window === "undefined") return;
    window.speechSynthesis?.cancel();
    if (window.speechSynthesis?.paused) window.speechSynthesis.resume();
    setSpeaking(false);
    setPaused(false);
  }, [releaseAudio]);

  const pause = useCallback(() => {
    pausedRef.current = true;
    if (audioRef.current) audioRef.current.pause();
    else if (!requestRef.current) window.speechSynthesis?.pause();
    setPaused(true);
  }, []);

  const resume = useCallback(() => {
    pausedRef.current = false;
    const audio = audioRef.current;
    if (audio) void audio.play().catch(() => {
      if (audioRef.current === audio && !pausedRef.current) cancel();
    });
    else if (!requestRef.current) window.speechSynthesis?.resume();
    setPaused(false);
  }, [cancel]);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || (!neural && !window.speechSynthesis)) return;
      const narration = text.replace(/https?:\/\/\S+/gi, "").replace(/\s*•\s*/g, ". ").trim();
      const chunks = chunkSpeech(narration);
      if (chunks.length === 0) return;

      cancel();
      const generation = generationRef.current;
      setSpeaking(true);
      setPaused(false);
      callbacksRef.current.onStart?.();

      const finish = () => {
        setSpeaking(false);
        setPaused(false);
        callbacksRef.current.onEnd?.();
      };

      const speakAt = (index: number) => {
        if (!mountedRef.current || generation !== generationRef.current) return;
        const chunk = chunks[index];
        if (!chunk || !window.speechSynthesis) {
          finish();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunk);
        utterance.lang = lang;
        const voice = pickVoice(window.speechSynthesis.getVoices(), lang, voiceGender);
        if (voice) utterance.voice = voice;

        utterance.onend = () => speakAt(index + 1);
        utterance.onerror = (event) => {
          // "interrupted" / "canceled" are expected when we replace an answer.
          if (event.error === "interrupted" || event.error === "canceled") return;
          speakAt(index + 1);
        };

        window.speechSynthesis.speak(utterance);
      };

      if (!neural || narration.length > 4000) {
        speakAt(0);
        return;
      }

      const controller = new AbortController();
      requestRef.current = controller;
      const fallback = () => {
        if (controller.signal.aborted) return;
        releaseAudio();
        if (pausedRef.current) window.speechSynthesis?.pause();
        speakAt(0);
      };
      void fetchNarration(narration, lang, voiceGender, controller.signal).then((blob) => {
        if (controller.signal.aborted) return;
        const audio = new Audio(URL.createObjectURL(blob));
        audioRef.current = audio;
        audio.onended = () => {
          releaseAudio();
          finish();
        };
        audio.onerror = fallback;
        if (!pausedRef.current) void audio.play().catch(() => {
          if (!pausedRef.current) fallback();
        });
      }).catch(fallback);
    },
    [cancel, lang, neural, releaseAudio, voiceGender],
  );

  return { supported, speaking, paused, speak, pause, resume, cancel };
}
