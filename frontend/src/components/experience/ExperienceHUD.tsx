import {
  ChevronDown,
  ChevronUp,
  Headset,
  Info,
  Loader2,
  MapPin,
  Maximize,
  MessageCircle,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import PromptBar from "@/components/PromptBar";
import { getPortraitAsset } from "@/data/characters";
import { cityPhotoSrcSet, getCityPhoto } from "@/data/cityPhotos";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import "./ExperienceHUD.css";

import { languageOptions } from "@/i18n/languages";
import { useLanguage } from "@/i18n/LanguageProvider";
import { markdownToPlainText } from "@/lib/plainText";
import { cn, format } from "@/lib/utils";
import type {
  ChatError,
  ChatMessage,
  ChatStatus,
  CityEntry,
  HealthResponse,
  Language,
  SpeechRecognitionErrorCode,
  VoiceGender,
} from "@/types";

interface ExperienceHUDProps {
  entry: CityEntry;
  cities: CityEntry[];
  health: HealthResponse | null;
  messages: ChatMessage[];
  welcome: string;
  suggestions: string[];
  status: ChatStatus;
  chatError: ChatError | null;
  interimTranscript: string;
  speechSupported: boolean;
  listening: boolean;
  speaking: boolean;
  voicePaused: boolean;
  speechError: SpeechRecognitionErrorCode | null;
  muted: boolean;
  voiceGender: VoiceGender;
  demo: boolean;
  vrSupported: boolean | null;
  inVR: boolean;
  vrError: boolean;
  fullscreen: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onRetry: () => void;
  onNewChat: () => void;
  onMicToggle: () => void;
  onToggleMute: () => void;
  onVoiceChange: (voice: VoiceGender) => void;
  onStopVoice: () => void;
  onContinueVoice: () => void;
  onEnterVr: () => void;
  onExitVr: () => void;
  onToggleFullscreen: () => void;
  onReturnToChat: () => void;
  onSelectCity: (cityId: string) => void;
  onExit: () => void;
}

const PILL =
  "pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-2 font-sans text-[0.62rem] font-bold uppercase tracking-[0.12em] text-cream/85 backdrop-blur-md transition hover:border-white/35 hover:bg-black/55 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 disabled:cursor-not-allowed disabled:opacity-40";
const HUD_SELECT =
  "pointer-events-auto cursor-pointer rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-sans text-[0.56rem] font-bold uppercase tracking-[0.12em] text-cream/85 outline-none transition hover:border-white/35 hover:text-cream focus-visible:ring-2 focus-visible:ring-cream/60 [color-scheme:dark]";

type VoiceStatus = "idle" | "listening" | "thinking" | "speaking";

function GuideHeader({ persona, image, children }: {
  persona: string;
  image?: string;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const mobile = useMediaQuery("(max-width: 1023px)");
  const panel = useRef<HTMLDialogElement>(null);
  if (!mobile) {
    return <header className="flex flex-wrap items-start justify-between gap-2">{children}</header>;
  }

  const label = `${t.nav.menu} · ${persona}`;
  return (
    <header className="experience-mobile-header">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={label}
        onClick={() => panel.current?.showModal()}
        className="pointer-events-auto grid size-14 place-items-center overflow-hidden rounded-full border-2 border-saffron bg-[#17232c] font-display text-xl shadow-lg focus-visible:ring-2 focus-visible:ring-white"
      >
        {image ? <img src={image} alt="" draggable={false} className="size-full object-cover object-top" /> : persona.slice(0, 1)}
      </button>
      <dialog
        ref={panel}
        aria-label={label}
        className="experience-menu pointer-events-auto"
        onKeyDown={(event) => {
          if (event.key === "Escape") event.stopPropagation();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget || (event.target instanceof Element && event.target.closest("button"))) {
            panel.current?.close();
          }
        }}
      >
        <div className="relative p-3">
          <button type="button" aria-label={t.common.close} className="absolute end-2 top-2 grid size-11 place-items-center rounded-full bg-white/10">
            <X className="size-5" />
          </button>
          {children}
        </div>
      </dialog>
    </header>
  );
}

function CityRailList({
  cities,
  selectedId,
  language,
  onSelect,
}: {
  cities: CityEntry[];
  selectedId: string;
  language: Language;
  onSelect: (cityId: string) => void;
}) {
  return (
    <div className="chat-scroll min-h-0 flex-1 space-y-0.5 overflow-y-auto p-1.5">
      {cities.map((item) => {
        const photo = getCityPhoto(item.id);
        const fallback = getPortraitAsset(item.id);
        const selected = item.id === selectedId;
        const cityName = item.names[language];
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            aria-current={selected ? "true" : undefined}
            aria-label={cityName}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-xl border px-2 py-1.5 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron/70",
              selected
                ? "border-saffron/60 bg-saffron/15 text-cream"
                : "border-transparent text-cream/75 hover:border-white/20 hover:bg-white/10 hover:text-cream",
            )}
          >
            <span className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-black/40">
              {photo ? (
                <picture className="contents">
                  <source srcSet={cityPhotoSrcSet(photo)} sizes="40px" type="image/webp" />
                  <img
                    src={photo.png}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    width={480}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </picture>
              ) : fallback ? (
                <picture className="contents">
                  <source srcSet={fallback.webpSmall ?? undefined} type="image/webp" />
                  <img
                    src={fallback.png}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="size-full object-cover"
                  />
                </picture>
              ) : null}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-[0.78rem] font-semibold leading-tight">
                {cityName}
              </span>
              <span className="mt-0.5 block truncate font-sans text-[0.52rem] uppercase tracking-[0.14em] text-cream/45">
                {item.persona.name[language]}
              </span>
            </span>
            {selected ? <span className="size-1.5 shrink-0 rounded-full bg-saffron" /> : null}
          </button>
        );
      })}
    </div>
  );
}

export function ExperienceHUD({
  entry,
  cities,
  health,
  messages,
  welcome,
  suggestions,
  status,
  chatError,
  interimTranscript,
  speechSupported,
  listening,
  speaking,
  voicePaused,
  speechError,
  muted,
  voiceGender,
  demo,
  vrSupported,
  inVR,
  vrError,
  fullscreen,
  onSend,
  onStop,
  onRetry,
  onNewChat,
  onMicToggle,
  onToggleMute,
  onVoiceChange,
  onStopVoice,
  onContinueVoice,
  onEnterVr,
  onExitVr,
  onToggleFullscreen,
  onReturnToChat,
  onSelectCity,
  onExit,
}: ExperienceHUDProps) {
  const { language, setLanguage, rtl, t } = useLanguage();
  const compact = useMediaQuery("(max-height: 640px)");
  const [cityPanelOpen, setCityPanelOpen] = useState(false);
  const [captionOpen, setCaptionOpen] = useState(true);
  const captionBodyRef = useRef<HTMLDivElement>(null);

  const persona = entry.persona.name[language];
  const city = entry.names[language];
  const portrait = getPortraitAsset(entry.id);
  const busy = status === "thinking" || status === "streaming";

  const lastUser = [...messages].reverse().find((message) => message.role === "user");
  const lastGuide = [...messages].reverse().find((message) => message.role === "assistant");
  const lastGuideText = lastGuide ? markdownToPlainText(lastGuide.content) : "";
  const lastGuideId = lastGuide?.id ?? null;

  useEffect(() => {
    const node = captionBodyRef.current;
    if (node) node.scrollTop = 0;
  }, [captionOpen, lastGuideId]);

  useEffect(() => {
    const node = captionBodyRef.current;
    if (!node || !captionOpen || status !== "streaming") return;
    node.scrollTop = node.scrollHeight;
  }, [captionOpen, lastGuideText, status]);

  let voiceStatus: VoiceStatus = "idle";
  if (listening) voiceStatus = "listening";
  else if (status === "thinking") voiceStatus = "thinking";
  else if (status === "streaming" || speaking) voiceStatus = "speaking";

  const statusLabels: Record<VoiceStatus, string> = {
    idle: t.experience.statusIdle,
    listening: t.experience.statusListening,
    thinking: t.experience.statusThinking,
    speaking: t.experience.statusSpeaking,
  };

  const statusTone: Record<VoiceStatus, string> = {
    idle: "bg-cream/50",
    listening: "bg-terracotta motion-safe:animate-pulse",
    thinking: "bg-saffron motion-safe:animate-pulse",
    speaking: "bg-emerald-300/80",
  };

  const modeLabel =
    health?.mode === "mock"
      ? t.chat.modeMock
      : health?.mode === "unconfigured"
        ? t.chat.modeUnconfigured
        : t.chat.modeLive;
  const modeTone =
    health?.mode === "mock"
      ? "border-amber-400/30 bg-amber-400/10 text-amber-200"
      : health?.mode === "unconfigured"
        ? "border-red-400/30 bg-red-400/10 text-red-200"
        : "border-emerald-400/25 bg-emerald-400/10 text-emerald-200";

  const chatErrorMessage = chatError
    ? ((t.errors as Record<string, string>)[chatError.code] ?? chatError.message)
    : null;

  const speechErrorMessage = speechError ? t.experience.micErrors[speechError] : null;

  const questions = suggestions.map((prompt) => ({
    key: prompt,
    name: prompt,
    prompt,
    icon: <Sparkles size={15} />,
  }));

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="experience-hud pointer-events-none absolute inset-0 z-20 flex flex-col justify-between gap-3 p-3 text-cream sm:p-5"
    >
      {portrait ? (
        <picture className="experience-guide">
          {portrait.webp ? (
            <source
              srcSet={
                portrait.webpSmall
                  ? `${portrait.webpSmall} 480w, ${portrait.webp} 1024w`
                  : portrait.webp
              }
              sizes="15rem"
              type="image/webp"
            />
          ) : null}
          <img
            src={portrait.png}
            alt={format(t.featured.imageAlt, { name: persona, city })}
            draggable={false}
            width={1024}
            height={1536}
            loading="eager"
            decoding="async"
          />
        </picture>
      ) : null}

      <aside
        aria-label={t.experience.cities}
        className="experience-cities pointer-events-auto absolute bottom-28 left-3 top-24 z-20 hidden w-56 flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0b101ce6] shadow-2xl backdrop-blur-xl xl:flex"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
          <p className="font-sans text-[0.55rem] font-bold uppercase tracking-[0.2em] text-cream/55">
            {t.experience.cities}
          </p>
          <span className="rounded-full border border-white/10 bg-white/5 px-1.5 py-0.5 font-sans text-[0.52rem] font-bold text-cream/50">
            {cities.length}
          </span>
        </div>
        <CityRailList
          cities={cities}
          selectedId={entry.id}
          language={language}
          onSelect={onSelectCity}
        />
      </aside>

      {cityPanelOpen ? (
        <div className="pointer-events-auto absolute inset-0 z-30 xl:hidden">
          <button
            type="button"
            aria-label={t.common.close}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setCityPanelOpen(false)}
          />
          <aside
            aria-label={t.experience.cities}
            className="absolute bottom-0 left-0 top-0 flex w-[82%] max-w-xs flex-col overflow-hidden border-r border-white/15 bg-[#0b101cf5] p-2 shadow-2xl"
          >
            <div className="flex items-center justify-between px-2 py-1.5">
              <p className="font-sans text-[0.58rem] font-bold uppercase tracking-[0.2em] text-cream/60">
                {t.experience.cities}
              </p>
              <button
                type="button"
                onClick={() => setCityPanelOpen(false)}
                aria-label={t.common.close}
                className={cn(PILL, "size-9 justify-center px-0")}
              >
                <X className="size-4" />
              </button>
            </div>
            <CityRailList
              cities={cities}
              selectedId={entry.id}
              language={language}
              onSelect={(cityId) => {
                setCityPanelOpen(false);
                onSelectCity(cityId);
              }}
            />
          </aside>
        </div>
      ) : null}

      <GuideHeader persona={persona} image={portrait?.webpTiny ?? portrait?.png}>
        <div className="experience-nav flex max-w-[85%] flex-wrap items-start gap-2">
          <button
            type="button"
            onClick={onReturnToChat}
            aria-label={t.experience.returnToChat}
            className={PILL}
          >
            <MessageCircle className="size-3.5" />
            <span className="hidden sm:inline">{t.experience.returnToChat}</span>
          </button>

          <button
            type="button"
            onClick={() => setCityPanelOpen(true)}
            aria-label={t.experience.cities}
            title={t.experience.cities}
            className={cn(PILL, "xl:hidden")}
          >
            <MapPin className="size-3.5" />
            <span className="hidden sm:inline">{t.experience.cities}</span>
          </button>

          <div className="experience-identity pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/15 bg-black/35 px-3.5 py-2.5 backdrop-blur-md">
            <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-saffron/40 bg-emerald-400/15 font-display text-base text-saffron">
              {portrait ? (
                <picture className="contents">
                  <source srcSet={portrait.webpSmall ?? undefined} type="image/webp" />
                  <img
                    src={portrait.png}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="size-full object-cover object-top"
                  />
                </picture>
              ) : (
                persona.slice(0, 1)
              )}
              <span
                className={cn(
                  "absolute bottom-0 end-0 size-2.5 rounded-full border border-black/70",
                  statusTone[voiceStatus],
                )}
              />
            </span>
            <div className="min-w-0 leading-tight">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="truncate font-display text-sm font-semibold text-cream">{persona}</p>
                <span
                  className={cn(
                    "rounded-full border px-1.5 py-0.5 font-sans text-[0.48rem] font-bold uppercase tracking-[0.08em]",
                    modeTone,
                  )}
                >
                  {modeLabel}
                </span>
              </div>
              <p className="mt-0.5 flex items-center gap-1 truncate font-sans text-[0.58rem] uppercase tracking-[0.16em] text-cream/50">
                <MapPin className="size-2.5" />
                {city}
              </p>
              <p
                className="mt-1 flex items-center gap-1.5 font-sans text-[0.56rem] font-bold uppercase tracking-[0.16em] text-cream/70"
                aria-live="polite"
              >
                <span className={cn("size-1.5 rounded-full", statusTone[voiceStatus])} />
                {statusLabels[voiceStatus]}
                {muted ? ` · ${t.experience.mute}` : ""}
              </p>
            </div>
          </div>

          {demo ? (
            <span className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-saffron/25 bg-saffron/10 px-2.5 py-1 font-sans text-[0.55rem] font-bold uppercase tracking-[0.1em] text-saffron/90">
              <Info className="size-3" />
              {t.experience.demoBadge}
            </span>
          ) : null}
        </div>

        <div className="experience-actions pointer-events-auto order-first ms-auto flex max-w-full flex-wrap items-center justify-end gap-1.5 sm:order-none">
          <button
            type="button"
            onClick={inVR ? onExitVr : onEnterVr}
            disabled={!inVR && vrSupported === false}
            title={
              vrSupported === false
                ? t.experience.vrUnsupported
                : inVR
                  ? t.experience.exitVr
                  : t.experience.enterVr
            }
            className={cn(PILL, inVR && "border-emerald-400/40 text-emerald-200")}
            aria-label={inVR ? t.experience.exitVr : t.experience.enterVr}
          >
            {vrSupported === null && !inVR ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Headset className="size-4" />
            )}
            <span className="hidden sm:inline">
              {inVR ? t.experience.exitVr : t.experience.enterVr}
            </span>
          </button>

          {speaking || voicePaused ? (
            <button
              type="button"
              onClick={voicePaused ? onContinueVoice : onStopVoice}
              className={cn(PILL, "size-9 justify-center px-0")}
              aria-label={voicePaused ? t.experience.continueVoice : t.experience.stopVoice}
              title={voicePaused ? t.experience.continueVoice : t.experience.stopVoice}
            >
              {voicePaused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
          ) : null}

          <button
            type="button"
            onClick={onToggleMute}
            className={cn(PILL, "size-9 justify-center px-0")}
            aria-label={muted ? t.experience.unmute : t.experience.mute}
            title={muted ? t.experience.unmute : t.experience.mute}
            aria-pressed={muted}
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className={cn(PILL, "hidden size-9 justify-center px-0 sm:inline-flex")}
            aria-label={fullscreen ? t.experience.exitFullscreen : t.experience.fullscreen}
            title={fullscreen ? t.experience.exitFullscreen : t.experience.fullscreen}
          >
            {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
          </button>

          <button
            type="button"
            onClick={onExit}
            className={cn(PILL, "size-9 justify-center px-0")}
            aria-label={t.experience.exitAria}
            title={t.experience.close}
          >
            <X className="size-4" />
          </button>

          <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 p-1 backdrop-blur-md">
            <select
              value={voiceGender}
              onChange={(event) => onVoiceChange(event.target.value as VoiceGender)}
              aria-label={t.experience.voiceLabel}
              title={t.experience.voiceLabel}
              className={HUD_SELECT}
            >
              <option value="male">{t.experience.voiceMale}</option>
              <option value="female">{t.experience.voiceFemale}</option>
            </select>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
              aria-label={t.language.label}
              title={t.language.label}
              className={HUD_SELECT}
            >
              {languageOptions.map((option) => (
                <option key={option} value={option}>
                  {t.language[option]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </GuideHeader>

      <div className="experience-dock relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center gap-2">
        <div className="experience-caption pointer-events-auto flex w-full flex-col overflow-hidden rounded-lg border border-white/15 bg-black/60 px-3 py-2 backdrop-blur-md sm:px-4 sm:py-3">
          {lastUser ? (
            <div className="flex shrink-0 items-center justify-between gap-2">
              <p className="min-w-0 flex-1 truncate font-sans text-[0.58rem] font-bold uppercase tracking-[0.18em] text-cream/45">
                {t.experience.you} · {lastUser.content}
              </p>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCaptionOpen((open) => !open)}
                  aria-expanded={captionOpen}
                  aria-label={
                    captionOpen ? t.experience.captionCollapse : t.experience.captionExpand
                  }
                  title={captionOpen ? t.experience.captionCollapse : t.experience.captionExpand}
                  className="inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cream/75 transition hover:border-white/35 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
                >
                  {captionOpen ? (
                    <ChevronDown aria-hidden="true" className="size-4" />
                  ) : (
                    <ChevronUp aria-hidden="true" className="size-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onNewChat}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-saffron/35 px-3 py-2 text-xs font-semibold text-saffron transition hover:bg-saffron/15"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  {t.chat.newChat}
                </button>
              </div>
            </div>
          ) : null}

          {captionOpen ? (
            <div
              ref={captionBodyRef}
              className="chat-scroll experience-caption__body mt-1.5 overflow-y-auto overscroll-contain pe-1"
              aria-live="polite"
            >
              {interimTranscript ? (
                <p className="mb-1.5 text-sm italic text-cream/65">“{interimTranscript}”</p>
              ) : null}

              <p
                key={lastGuideId ?? "welcome"}
                dir="auto"
                className="whitespace-pre-wrap text-balance text-[0.95rem] leading-relaxed text-cream drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)] sm:text-base"
              >
                {lastGuide
                  ? lastGuideText
                  : status === "thinking"
                    ? `${t.experience.statusThinking}…`
                    : welcome}
                {status === "streaming" ? (
                  <span className="ms-0.5 inline-block h-4 w-[2px] animate-caret bg-saffron align-middle" />
                ) : null}
              </p>

              {demo ? (
                <p className="mt-2 flex items-start gap-1.5 border-t border-white/10 pt-2 font-sans text-[0.6rem] leading-relaxed text-cream/55">
                  <Info className="mt-0.5 size-3 shrink-0 text-saffron/80" />
                  {format(t.experience.demoNote, { city })}
                </p>
              ) : null}
            </div>
          ) : (
            <p
              dir="auto"
              className="experience-caption__preview mt-0.5 truncate text-[0.78rem] leading-5 text-cream/75"
            >
              {lastGuide
                ? lastGuideText
                : status === "thinking"
                  ? `${t.experience.statusThinking}…`
                  : welcome}
            </p>
          )}
        </div>

        {chatErrorMessage ? (
          <div className="pointer-events-auto flex w-full items-center justify-between gap-3 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2 text-[0.7rem] leading-relaxed text-red-100">
            <span>{chatErrorMessage}</span>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-300/30 px-2.5 py-1 font-sans text-[0.6rem] font-bold uppercase tracking-[0.1em] transition hover:bg-red-400/15"
            >
              <RotateCcw className="size-3" />
              {t.experience.tryAgain}
            </button>
          </div>
        ) : null}

        {speechErrorMessage || vrError ? (
          <p className="pointer-events-auto max-w-xl rounded-xl border border-amber-300/25 bg-amber-400/10 px-3.5 py-2 text-center font-sans text-[0.68rem] leading-relaxed text-amber-100">
            {speechErrorMessage ?? (vrError ? t.experience.vrError : null)}
          </p>
        ) : null}

        {!busy && messages.length === 0 && !compact ? (
          <div className="experience-quick pointer-events-auto hidden max-w-full gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:flex">
            {suggestions.slice(0, 2).map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => onSend(question)}
                className="shrink-0 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 font-sans text-[0.66rem] text-cream/75 backdrop-blur-md transition hover:border-white/35 hover:text-cream"
              >
                {question}
              </button>
            ))}
          </div>
        ) : null}

        <PromptBar
          className="experience-prompt pointer-events-auto"
          placeholder={format(t.experience.askPlaceholder, { name: persona, city })}
          labels={{
            input: format(t.experience.askAria, { name: persona }),
            menu: t.experience.suggestions,
            send: t.experience.send,
            stop: t.experience.stopResponse,
          }}
          sources={questions}
          commands={questions}
          models={[]}
          efforts={[]}
          voice={
            speechSupported
              ? {
                  label: listening
                    ? t.experience.micStop
                    : format(t.experience.micStart, { name: persona }),
                  status: t.experience.statusListening,
                  listening,
                  toggle: onMicToggle,
                }
              : undefined
          }
          busy={busy}
          onSend={onSend}
          onStop={onStop}
          width={672}
          maxRows={compact ? 2 : 4}
          background="rgba(19, 21, 32, .88)"
          menuBackground="#1d202e"
          color="#fff4e2"
        />

        {!speechSupported && (
          <p className="experience-hint max-w-xl text-center text-xs text-cream/85">
            {t.experience.micUnavailable}
          </p>
        )}
      </div>
    </div>
  );
}
