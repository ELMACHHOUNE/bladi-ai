import { useCallback, useEffect, useRef, useState } from "react";

import type {
  SpeechRecognitionConstructor,
  SpeechRecognitionErrorCode,
  SpeechRecognitionErrorEventLike,
  SpeechRecognitionEventLike,
  SpeechRecognitionLike,
} from "@/types";

interface UseSpeechRecognitionOptions {
  lang?: string;
  onFinalResult?: (transcript: string) => void;
}

interface UseSpeechRecognitionReturn {
  supported: boolean;
  listening: boolean;
  interimTranscript: string;
  error: SpeechRecognitionErrorCode | null;
  start: () => Promise<void>;
  stop: () => void;
  cancel: () => void;
  toggle: () => Promise<void>;
  clearError: () => void;
}

function getRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;

  const win = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };

  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function toErrorCode(error: string): SpeechRecognitionErrorCode {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "permission";
    case "no-speech":
      return "no-speech";
    case "audio-capture":
      return "audio-capture";
    case "network":
      return "network";
    case "aborted":
      return "unknown";
    default:
      return "unknown";
  }
}

export function useSpeechRecognition(
  options: UseSpeechRecognitionOptions = {},
): UseSpeechRecognitionReturn {
  const { lang = "en-US", onFinalResult } = options;

  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<SpeechRecognitionErrorCode | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onFinalResultRef = useRef(onFinalResult);
  const langRef = useRef(lang);

  useEffect(() => {
    onFinalResultRef.current = onFinalResult;
  }, [onFinalResult]);

  useEffect(() => {
    langRef.current = lang;
    if (recognitionRef.current) recognitionRef.current.lang = lang;
  }, [lang]);

  useEffect(() => {
    setSupported(getRecognitionConstructor() !== null);
  }, []);

  const discardRecognition = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognitionRef.current = null;
    recognition.onresult = null;
    recognition.onstart = null;
    recognition.onend = null;
    recognition.onerror = null;
    recognition.abort();
  }, []);

  useEffect(() => discardRecognition, [discardRecognition]);

  const cancel = useCallback(() => {
    discardRecognition();
    setInterimTranscript("");
    setListening(false);
    setError(null);
  }, [discardRecognition]);

  const ensureRecognition = useCallback((): SpeechRecognitionLike | null => {
    if (recognitionRef.current) return recognitionRef.current;

    const Recognition = getRecognitionConstructor();
    if (!Recognition) return null;

    const recognition = new Recognition();
    recognition.lang = langRef.current;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      setError(null);
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript ?? "";
        if (result.isFinal) {
          const finalText = transcript.trim();
          setInterimTranscript("");
          if (finalText) onFinalResultRef.current?.(finalText);
        } else {
          interim += transcript;
        }
      }
      if (interim) setInterimTranscript(interim);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === "aborted") return;
      setError(toErrorCode(event.error));
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      setInterimTranscript("");
    };

    recognitionRef.current = recognition;
    return recognition;
  }, []);

  const start = useCallback(async () => {
    const recognition = ensureRecognition();
    if (!recognition) {
      setError("unsupported");
      return;
    }

    recognition.lang = langRef.current;
    setError(null);
    try {
      recognition.start();
    } catch (caught) {
      if (caught instanceof Error && caught.name === "InvalidStateError") return;
      setError("start");
    }
  }, [ensureRecognition]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const toggle = useCallback(async () => {
    if (listening) stop();
    else await start();
  }, [listening, start, stop]);

  const clearError = useCallback(() => setError(null), []);

  return {
    supported,
    listening,
    interimTranscript,
    error,
    start,
    stop,
    cancel,
    toggle,
    clearError,
  };
}
