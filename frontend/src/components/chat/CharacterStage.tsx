import { motion, useReducedMotion } from "motion/react";
import { useRef } from "react";

import { GuideAvatar } from "@/components/GuideAvatar";
import { MoroccanStar, ZellijPattern } from "@/components/ZellijPattern";
import { getPortraitAsset, mainGuide } from "@/data/characters";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn, format } from "@/lib/utils";
import type { CatalogEntry, CharacterState } from "@/types";

interface CharacterStageProps {
  entry: CatalogEntry;
  characterState: CharacterState;
  reaction: string | null;
  isStreaming: boolean;
  isThinking: boolean;
  compact?: boolean;
  onReact: () => void;
  className?: string;
}

const animations: Record<
  CharacterState,
  { y?: number[]; rotate?: number[]; scale?: number[] } | undefined
> = {
  idle: { y: [0, -4, 0], rotate: [0, 0.45, 0] },
  greeting: { y: [0, -8, 0], scale: [1, 1.035, 1] },
  listening: { rotate: [-1.1, 1.1, -1.1], y: [0, -1, 0] },
  thinking: { y: [0, -2, 0], rotate: [-0.7, 0.7, -0.7] },
  talking: { y: [0, -3, 0], scale: [1, 1.012, 1] },
  error: undefined,
};

const durations: Record<CharacterState, number> = {
  idle: 5.5,
  greeting: 1.8,
  listening: 4.2,
  thinking: 2.4,
  talking: 1.05,
  error: 0,
};

export function CharacterStage({
  entry,
  characterState,
  reaction,
  isStreaming,
  isThinking,
  compact = false,
  onReact,
  className,
}: CharacterStageProps) {
  const { language, t } = useLanguage();
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  const portrait = getPortraitAsset(entry.id);
  const isMorocco = entry.id === "morocco";
  const persona = entry.persona.name[language];
  const city = isMorocco ? entry.names[language] : entry.names[language];
  const showMainArtwork = isMorocco && mainGuide.hasArtwork;

  const bubbleText = reaction
    ? reaction
    : isThinking
      ? `${t.chat.thinking}…`
      : isStreaming
        ? `${t.chat.typing}…`
        : entry.greetings[language];

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType === "touch" || !stageRef.current || !tiltRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    tiltRef.current.style.transform = `perspective(900px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
  }

  function resetTilt() {
    if (tiltRef.current) tiltRef.current.style.transform = "";
  }

  const activeAnimation = reduced ? undefined : animations[characterState];

  function renderArtwork(compactView: boolean) {
    if (portrait?.hasArtwork) {
      return (
        <picture className="flex h-full w-full items-end justify-center">
          {portrait.webp ? <source srcSet={portrait.webp} type="image/webp" /> : null}
          <img
            src={portrait.png}
            alt={format(t.featured.imageAlt, { name: persona, city })}
            draggable={false}
            width={1024}
            height={1536}
            loading="eager"
            decoding="async"
            className={cn(
              "h-full max-h-full w-auto max-w-full select-none object-contain object-bottom",
              compactView
                ? "drop-shadow-[0_8px_10px_rgba(27,27,47,0.22)]"
                : "drop-shadow-[0_18px_20px_rgba(27,27,47,0.2)]",
            )}
          />
        </picture>
      );
    }

    if (showMainArtwork) {
      return (
        <span
          className={cn(
            "relative block h-full overflow-hidden border border-terracotta/25 bg-ink ring-1 ring-cream/30",
            compactView
              ? "aspect-[3/4] w-auto rounded-t-full rounded-b-[0.9rem] shadow-[0_8px_14px_-8px_rgba(27,27,47,0.6)]"
              : "w-full rounded-t-full rounded-b-[1.5rem] shadow-[0_22px_34px_-18px_rgba(27,27,47,0.6)]",
          )}
        >
          <img
            src={mainGuide.webp ?? mainGuide.png}
            alt={t.character.mainLabel}
            draggable={false}
            loading="eager"
            decoding="async"
            width={1024}
            height={1536}
            className="size-full select-none object-cover object-[50%_10%]"
          />
          {compactView ? null : (
            <>
              <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(15,13,12,0.62),transparent_46%)]" />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-2">
                <span className="rounded-full border border-cream/25 bg-ink/72 px-2.5 py-1 font-sans text-[0.55rem] font-bold uppercase tracking-[0.16em] text-cream backdrop-blur-sm">
                  {persona}
                </span>
              </span>
            </>
          )}
        </span>
      );
    }

    return (
      <GuideAvatar
        name={persona}
        city={city}
        cityId={entry.id}
        accent={entry.id === "morocco" ? "var(--terracotta)" : undefined}
        variant={isMorocco ? "main" : "city"}
        size={compactView ? "md" : "xl"}
        decorative
        className={cn(
          "rounded-t-full border-terracotta/20 bg-background/55",
          compactView
            ? "rounded-b-[1rem]"
            : "h-[88%] w-auto min-w-[88px] max-w-[148px] rounded-b-[1.6rem]",
        )}
      />
    );
  }

  function renderAnimatedArtwork(compactView: boolean) {
    return (
      <motion.div
        style={{ opacity: characterState === "error" ? 0.82 : 1 }}
        animate={activeAnimation}
        transition={
          activeAnimation
            ? {
                duration: durations[characterState],
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        className="relative flex h-full w-full origin-bottom items-end justify-center"
      >
        {compactView ? (
          renderArtwork(true)
        ) : (
          <div
            ref={tiltRef}
            className="relative flex h-full w-full origin-bottom items-end justify-center transition-transform duration-200 ease-out will-change-transform motion-reduce:transition-none [transform:perspective(900px)_rotateX(0deg)_rotateY(0deg)]"
          >
            {renderArtwork(false)}
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <div
      ref={stageRef}
      onPointerMove={compact ? undefined : handlePointerMove}
      onPointerLeave={compact ? undefined : resetTilt}
      className={cn(
        "relative shrink-0 overflow-hidden border-b border-border bg-cream-deep/55",
        compact ? "px-3 py-2 sm:px-4 sm:py-2.5" : "px-4 py-3",
        className,
      )}
    >
      <ZellijPattern
        className="text-terracotta"
        opacity={compact ? 0.06 : 0.075}
        tile={compact ? 44 : 52}
      />

      {compact ? (
        <div className="relative flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onReact}
            aria-label={t.character.reactAria}
            className="group relative z-10 flex h-14 w-14 shrink-0 items-end justify-center rounded-t-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream-deep motion-safe:active:scale-[0.97] sm:h-16 sm:w-16"
          >
            <span className="pointer-events-none absolute bottom-0 left-1/2 size-[78%] -translate-x-1/2 rounded-full bg-terracotta/10 blur-xl" />
            {renderAnimatedArtwork(true)}
          </button>

          <div
            className="relative z-10 min-w-0 flex-1 rounded-[1.1rem] rounded-es-md border border-border bg-background/95 px-3 py-2 shadow-[0_8px_18px_-16px_rgba(27,27,47,0.7)]"
            aria-live="polite"
          >
            <div className="flex items-center gap-2">
              <span className="flex min-w-0 items-center gap-1.5 font-sans text-[0.55rem] font-bold uppercase tracking-[0.16em] text-terracotta">
                <MoroccanStar className="size-3 shrink-0" strokeWidth={2.2} />
                <span className="truncate">{t.chat.greetingLabel}</span>
              </span>
              <span className="ms-auto shrink-0 rounded-full border border-border bg-card px-2 py-0.5 font-sans text-[0.52rem] font-semibold text-muted-foreground">
                {t.character.states[characterState]}
              </span>
            </div>
            <p
              dir="auto"
              className={cn(
                "mt-0.5 truncate text-[0.78rem] leading-5 text-foreground sm:text-sm",
                reaction && "font-medium",
              )}
            >
              {bubbleText}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div
            className="pointer-events-none absolute inset-x-[8%] bottom-3 top-2 rounded-t-full border border-border/70"
            aria-hidden="true"
          />
          <div
            className={cn(
              "relative flex items-end gap-3 transition-[height]",
              isMorocco
                ? "h-[clamp(150px,22vh,200px)] sm:h-[clamp(168px,26vh,244px)]"
                : "h-[clamp(128px,20vh,188px)]",
            )}
          >
            <button
              type="button"
              onClick={onReact}
              aria-label={t.character.reactAria}
              className={cn(
                "group relative z-10 flex h-full w-[34%] min-w-[104px] max-w-[172px] shrink-0 items-end justify-center rounded-t-full transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream-deep motion-safe:active:scale-[0.97]",
                showMainArtwork && "w-[42%] min-w-[132px] max-w-[214px]",
              )}
            >
              <span className="pointer-events-none absolute bottom-0 left-1/2 size-[72%] -translate-x-1/2 rounded-full bg-terracotta/10 blur-2xl" />
              {renderAnimatedArtwork(false)}
            </button>

            <div
              className="relative z-10 mb-1 min-w-0 flex-1 self-center rounded-[1.4rem] rounded-es-md border border-border bg-background/95 p-3 shadow-[0_12px_28px_-24px_rgba(27,27,47,0.7)] sm:p-3.5"
              aria-live="polite"
            >
              <span
                className="absolute -start-1.5 bottom-5 size-3 rotate-45 border-b border-s border-border bg-background/95"
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-sans text-[0.58rem] font-bold uppercase tracking-[0.16em] text-terracotta">
                  <MoroccanStar className="size-3" strokeWidth={2.2} />
                  {t.chat.greetingLabel}
                </span>
                <span className="rounded-full border border-border bg-card px-2 py-0.5 font-sans text-[0.55rem] font-semibold text-muted-foreground">
                  {t.character.states[characterState]}
                </span>
              </div>
              <p
                dir="auto"
                className={cn(
                  "mt-2 line-clamp-5 text-[0.8rem] leading-5 text-foreground sm:text-sm sm:leading-6",
                  reaction && "font-medium",
                )}
              >
                {bubbleText}
              </p>
              <p className="mt-1.5 hidden font-sans text-[0.55rem] text-muted-foreground sm:block">
                {t.chat.characterHint}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
