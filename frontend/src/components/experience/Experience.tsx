import { useProgress } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { XR, createXRStore } from "@react-three/xr";
import { Headset, Loader2 } from "lucide-react";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getPortraitAsset } from "@/data/characters";
import { resolveExperienceAsset } from "@/data/experiences";
import { useChat } from "@/hooks/useChat";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { languageOptions } from "@/i18n/languages";
import { useLanguage } from "@/i18n/LanguageProvider";
import { markdownToPlainText } from "@/lib/plainText";
import { speechLocale } from "@/lib/speech";
import { format } from "@/lib/utils";
import type { CharacterState, CityEntry, HealthResponse, VoiceGender } from "@/types";

import { ExperienceHUD } from "./ExperienceHUD";
import { ExperienceScene } from "./ExperienceScene";

const MUTED_KEY = "halqa.experience.muted";
const VOICE_KEY = "halqa.experience.voice";

interface ExperienceProps {
  cityId: string;
  entry: CityEntry | null;
  cities: CityEntry[];
  catalogLoading: boolean;
  health: HealthResponse | null;
  onSelectCity: (cityId: string) => void;
  onExit: () => void;
  onReturnToChat: (cityId: string) => void;
}

function WebglFallback({ text }: { text: string }) {
  return (
    <div className="grid h-full place-items-center bg-[#0d0b09] p-8 text-center">
      <p className="max-w-sm font-sans text-sm leading-relaxed text-cream/75">{text}</p>
    </div>
  );
}

function LoadingVeil({ label }: { label: string }) {
  const { active, progress } = useProgress();
  const [visible, setVisible] = useState(true);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), 15_000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (active || progress < 100) {
      if (!timedOut) setVisible(true);
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 600);
    return () => window.clearTimeout(timer);
  }, [active, progress, timedOut]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 bg-[#0d0b09] transition-opacity duration-700">
      <div className="relative flex size-16 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full border border-saffron/30" />
        <Headset className="size-9 text-saffron" />
      </div>
      <p className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.34em] text-cream/65">
        {label}
      </p>
      <div className="h-px w-40 overflow-hidden rounded bg-white/10">
        <div
          className="h-full bg-saffron transition-[width] duration-300"
          style={{ width: `${Math.max(progress, 8)}%` }}
        />
      </div>
    </div>
  );
}

function ExperienceUnavailable({ cityId, onExit }: { cityId: string; onExit: () => void }) {
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-[#0d0b09] p-6 text-cream">
      <div className="w-full max-w-md rounded-[1.6rem] border border-white/15 bg-white/[0.04] p-7 text-center backdrop-blur">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-saffron/30 bg-saffron/10 text-saffron">
          <Headset className="size-6" />
        </span>
        <p className="mt-4 font-sans text-[0.6rem] font-bold uppercase tracking-[0.24em] text-saffron/80">
          {cityId}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold">
          {t.experience.unavailableTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-cream/60">{t.experience.unavailableBody}</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-saffron px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-[0.12em] text-ink transition hover:bg-saffron/90"
        >
          {t.experience.returnHome}
        </button>
      </div>
    </div>
  );
}

function ExperienceLoading({ label }: { label: string }) {
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-[#0d0b09] text-cream">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="size-8 animate-spin text-saffron" />
        <p className="font-sans text-[0.66rem] font-bold uppercase tracking-[0.28em] text-cream/60">
          {label}
        </p>
      </div>
    </div>
  );
}

function ExperienceView({
  entry,
  cities,
  health,
  onSelectCity,
  onExit,
  onReturnToChat,
}: {
  entry: CityEntry;
  cities: CityEntry[];
  health: HealthResponse | null;
  onSelectCity: (cityId: string) => void;
  onExit: () => void;
  onReturnToChat: (cityId: string) => void;
}) {
  const { language, setLanguage, rtl, t } = useLanguage();
  const asset = resolveExperienceAsset(entry.id);
  const portrait = getPortraitAsset(entry.id);
  const chat = useChat({ contextId: entry.id, entry, language });

  const persona = entry.persona.name[language];
  const city = entry.names[language];
  const welcome = format(t.experience.welcome, { name: persona, city });
  const suggestions = useMemo(
    () =>
      [
        t.experience.promptMedina,
        t.experience.promptFood,
        t.experience.promptPlaces,
        t.experience.promptTips,
      ].map((prompt) => format(prompt, { city })),
    [city, t],
  );

  const [voiceGender, setVoiceGender] = useState<VoiceGender>(() => {
    try {
      return window.localStorage.getItem(VOICE_KEY) === "female" ? "female" : "male";
    } catch {
      return "male";
    }
  });

  const locale = speechLocale[language];
  const synthesis = useSpeechSynthesis({
    lang: locale,
    neural: health?.neural_speech,
    voiceGender,
  });
  const speech = useSpeechRecognition({
    lang: locale,
    onFinalResult: (text) => {
      synthesis.cancel();
      chat.send(text);
    },
  });

  const [muted, setMuted] = useState(() => {
    try {
      return window.localStorage.getItem(MUTED_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [vrSupported, setVrSupported] = useState<boolean | null>(null);
  const [inVR, setInVR] = useState(false);
  const [vrError, setVrError] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [voiceStopped, setVoiceStopped] = useState(false);
  const [conversationId, setConversationId] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const spokenIdRef = useRef<string | null>("__init__");
  const greetedRef = useRef<string | null>(null);
  const xrStore = useMemo(() => createXRStore(), []);

  const { cancel: cancelSpeech, speak, speaking, paused: voicePaused, pause, resume } = synthesis;
  const { stop: stopListening, cancel: cancelListening } = speech;
  const { reset } = chat;

  const handleNewChat = useCallback(() => {
    cancelListening();
    cancelSpeech();
    reset();
    spokenIdRef.current = null;
    greetedRef.current = null;
    setVoiceStopped(false);
    setConversationId((id) => id + 1);
  }, [cancelListening, cancelSpeech, reset]);

  const handleVoiceChange = useCallback(
    (next: VoiceGender) => {
      if (next === voiceGender) return;
      cancelSpeech();
      setVoiceStopped(false);
      setVoiceGender(next);
    },
    [cancelSpeech, voiceGender],
  );

  const handleToggleVoice = useCallback(() => {
    handleVoiceChange(voiceGender === "male" ? "female" : "male");
  }, [handleVoiceChange, voiceGender]);

  const handleToggleLanguage = useCallback(() => {
    const index = languageOptions.indexOf(language);
    setLanguage(languageOptions[(index + 1) % languageOptions.length]);
  }, [language, setLanguage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VOICE_KEY, voiceGender);
    } catch {
      /* storage can be unavailable */
    }
  }, [voiceGender]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MUTED_KEY, muted ? "1" : "0");
    } catch {
      /* storage can be unavailable */
    }
    if (muted) cancelSpeech();
  }, [cancelSpeech, muted]);

  useEffect(() => {
    cancelSpeech();
    stopListening();
    setVoiceStopped(false);
  }, [cancelSpeech, language, stopListening]);

  useEffect(() => {
    return xrStore.subscribe((state) => setInVR(state.session != null));
  }, [xrStore]);

  useEffect(() => {
    const xr = typeof navigator !== "undefined" ? navigator.xr : undefined;
    if (!xr) {
      setVrSupported(false);
      return;
    }
    let cancelled = false;
    xr.isSessionSupported("immersive-vr")
      .then((supported) => {
        if (!cancelled) setVrSupported(supported);
      })
      .catch(() => {
        if (!cancelled) setVrSupported(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    return () => {
      void xrStore.getState().session?.end();
    };
  }, [xrStore]);

  const lastGuide = useMemo(
    () => [...chat.messages].reverse().find((message) => message.role === "assistant") ?? null,
    [chat.messages],
  );

  const lastResponseText = useMemo(
    () => (lastGuide ? markdownToPlainText(lastGuide.content) : welcome),
    [lastGuide, welcome],
  );

  useEffect(() => {
    if (spokenIdRef.current === "__init__") {
      spokenIdRef.current = lastGuide?.id ?? null;
      return;
    }
    if (!lastGuide || lastGuide.status !== "complete") return;
    if (spokenIdRef.current === lastGuide.id) return;
    if (muted || voiceStopped) return;
    spokenIdRef.current = lastGuide.id;
    speak(markdownToPlainText(lastGuide.content));
  }, [lastGuide, muted, speak, voiceStopped]);

  useEffect(() => {
    if (muted || voiceStopped || chat.messages.length > 0) return;
    const key = `${entry.id}:${language}`;
    if (greetedRef.current === key) return;
    const timer = window.setTimeout(() => {
      greetedRef.current = key;
      speak(welcome);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [chat.messages.length, entry.id, language, muted, speak, voiceStopped, welcome]);

  const handleSend = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || chat.streaming) return;
      cancelSpeech();
      stopListening();
      setVoiceStopped(false);
      chat.send(trimmed);
    },
    [cancelSpeech, chat, stopListening],
  );

  const handleMic = useCallback(() => {
    cancelSpeech();
    setVoiceStopped(false);
    void speech.toggle();
  }, [cancelSpeech, speech]);

  const handleStop = useCallback(() => {
    cancelSpeech();
    chat.stop();
  }, [cancelSpeech, chat]);

  const handleStopVoice = useCallback(() => {
    setVoiceStopped(true);
    if (speaking) pause();
    else cancelSpeech();
    stopListening();
  }, [cancelSpeech, pause, speaking, stopListening]);

  const handleContinueVoice = useCallback(() => {
    setVoiceStopped(false);
    if (voicePaused) resume();
  }, [resume, voicePaused]);

  const enterVR = useCallback(async () => {
    setVrError(false);
    try {
      await xrStore.enterVR();
    } catch {
      setVrError(true);
    }
  }, [xrStore]);

  const exitVR = useCallback(() => {
    void xrStore.getState().session?.end();
  }, [xrStore]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await containerRef.current?.requestFullscreen();
      }
    } catch {
      /* Fullscreen can be rejected; the experience still works. */
    }
  }, []);

  const handleExit = useCallback(() => {
    cancelSpeech();
    stopListening();
    onExit();
  }, [cancelSpeech, onExit, stopListening]);

  const handleReturnToChat = useCallback(() => {
    cancelSpeech();
    stopListening();
    onReturnToChat(entry.id);
  }, [cancelSpeech, entry.id, onReturnToChat, stopListening]);

  const avatarState: CharacterState = speech.listening
    ? "listening"
    : speaking && !voicePaused
      ? "talking"
      : chat.characterState;

  if (!asset) {
    return <ExperienceUnavailable cityId={entry.id} onExit={onExit} />;
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[70] select-none overflow-hidden bg-[#0d0b09] text-cream"
      role="region"
      aria-label={t.experience.guideAria.replace("{name}", persona).replace("{city}", city)}
    >
      <Canvas
        camera={{ position: [0, 1.55, 0], fov: 66, near: 0.1, far: 150 }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        style={{ position: "absolute", inset: 0, touchAction: "none" }}
        fallback={<WebglFallback text={t.experience.webglUnsupported} />}
      >
        <XR store={xrStore}>
          <Suspense fallback={null}>
            <ExperienceScene
              panoramaSrc={asset.panorama}
              panoramaError={t.experience.sceneError}
              modelUrl={asset.model}
              guidePortrait={portrait?.webp ?? null}
              avatarState={avatarState}
              guideName={persona}
              cityName={city}
              hint={t.experience.suggestions}
              suggestions={suggestions}
              lastResponse={lastResponseText}
              rtl={rtl}
              muted={muted}
              muteLabel={t.experience.mute}
              unmuteLabel={t.experience.unmute}
              stopVoiceLabel={t.experience.stopVoice}
              continueVoiceLabel={t.experience.continueVoice}
              exitLabel={t.experience.exitVr}
              newChatLabel={t.chat.newChat}
              voiceGender={voiceGender}
              voiceLabel={t.experience.voiceLabel}
              voiceMaleLabel={t.experience.voiceMale}
              voiceFemaleLabel={t.experience.voiceFemale}
              languageLabel={t.language.label}
              languageName={t.language[language]}
              onNewChat={handleNewChat}
              onAsk={handleSend}
              onToggleMute={() => setMuted((current) => !current)}
              onToggleVoice={handleToggleVoice}
              onToggleLanguage={handleToggleLanguage}
              onStopVoice={handleStopVoice}
              onContinueVoice={handleContinueVoice}
              onExit={exitVR}
            />
          </Suspense>
        </XR>
      </Canvas>

      <LoadingVeil label={t.experience.loadingEnvironment} />

      <ExperienceHUD
        key={conversationId}
        onNewChat={handleNewChat}
        entry={entry}
        cities={cities}
        onSelectCity={onSelectCity}
        health={health}
        messages={chat.messages}
        welcome={welcome}
        suggestions={suggestions}
        status={chat.status}
        chatError={chat.error}
        interimTranscript={speech.interimTranscript}
        speechSupported={speech.supported}
        listening={speech.listening}
        speaking={speaking && !voicePaused}
        voicePaused={voicePaused}
        speechError={speech.error}
        muted={muted}
        voiceGender={voiceGender}
        demo={asset.demo}
        vrSupported={vrSupported}
        inVR={inVR}
        vrError={vrError}
        fullscreen={fullscreen}
        onSend={handleSend}
        onStop={handleStop}
        onRetry={chat.retry}
        onMicToggle={handleMic}
        onToggleMute={() => setMuted((current) => !current)}
        onVoiceChange={handleVoiceChange}
        onStopVoice={handleStopVoice}
        onContinueVoice={handleContinueVoice}
        onEnterVr={() => void enterVR()}
        onExitVr={exitVR}
        onToggleFullscreen={() => void toggleFullscreen()}
        onReturnToChat={handleReturnToChat}
        onExit={handleExit}
      />

      <p className="sr-only" role="status" aria-live="polite">
        {chat.status === "thinking"
          ? t.experience.statusThinking
          : chat.status === "streaming"
            ? t.experience.statusSpeaking
            : speech.listening
              ? t.experience.statusListening
              : ""}
      </p>
    </div>
  );
}

export function Experience(props: ExperienceProps) {
  const { t } = useLanguage();
  const { onExit } = props;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.fullscreenElement) {
        onExit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onExit]);

  if (props.entry) {
    return (
      <ExperienceView
        entry={props.entry}
        cities={props.cities}
        health={props.health}
        onSelectCity={props.onSelectCity}
        onExit={onExit}
        onReturnToChat={props.onReturnToChat}
      />
    );
  }

  if (props.catalogLoading) {
    return <ExperienceLoading label={t.experience.loading} />;
  }

  return <ExperienceUnavailable cityId={props.cityId} onExit={onExit} />;
}
