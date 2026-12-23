import { ArrowUpRight, MessageCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";

import {
  heroGuideArtwork,
  heroGuideHeadArtwork,
  heroGuideHeadArtworkPng,
  heroGuideHeadArtworkSmall,
  heroGuideHeadArtworkTiny,
} from "@/data/characters";
import { useLanguage } from "@/i18n/LanguageProvider";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { Link } from "@/components/Link";
import { MoroccanStar, ZellijRosette } from "./ZellijPattern";
import "./GuideLauncher.css";

interface GuideLauncherProps {
  onOpenMorocco: () => void;
  experienceCityId?: string;
  onOpenExperience?: (cityId: string) => void;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function useHangingSwing(springBack: boolean) {
  const [dragging, setDragging] = useState(false);
  const session = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const swingRef = useRef<HTMLSpanElement>(null);
  const strapRef = useRef<HTMLSpanElement>(null);

  function paint(rotate: number, stretch: number) {
    if (swingRef.current) swingRef.current.style.transform = `rotate(${rotate}deg)`;
    if (strapRef.current) strapRef.current.style.transform = `scaleY(${stretch})`;
  }

  function onPointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    session.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    dragged.current = false;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* synthetic or inactive pointers cannot be captured */
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLElement>) {
    const current = session.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.moved && Math.abs(dx) + Math.abs(dy) > 6) {
      current.moved = true;
      dragged.current = true;
      setDragging(true);
    }
    if (!current.moved) return;
    event.preventDefault();
    if (swingRef.current) swingRef.current.style.transition = "none";
    if (strapRef.current) strapRef.current.style.transition = "none";
    paint(clamp(dx * 0.24 + dy * 0.05, -34, 34), 1 + clamp(dy, 0, 170) / 300);
  }

  function release(event: ReactPointerEvent<HTMLElement>) {
    const current = session.current;
    if (!current || current.id !== event.pointerId) return;
    session.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    if (!current.moved) return;
    const transition = springBack ? "transform 620ms cubic-bezier(0.34, 1.56, 0.64, 1)" : "none";
    if (swingRef.current) {
      swingRef.current.style.transition = transition;
      swingRef.current.style.transform = "rotate(0deg)";
    }
    if (strapRef.current) {
      strapRef.current.style.transition = transition;
      strapRef.current.style.transform = "scaleY(1)";
    }
    window.setTimeout(() => {
      dragged.current = false;
    }, 350);
  }

  function guardClick(event: ReactMouseEvent) {
    if (!dragged.current) return false;
    event.preventDefault();
    event.stopPropagation();
    return true;
  }

  return {
    swingRef,
    strapRef,
    dragging,
    guardClick,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
    },
  };
}

export function GuideLauncher({
  onOpenMorocco,
  experienceCityId,
  onOpenExperience,
}: GuideLauncherProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const reduced = usePrefersReducedMotion();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const vrSwing = useHangingSwing(!reduced);
  const guideSwing = useHangingSwing(!reduced);
  const {
    swingRef: vrSwingRef,
    strapRef: vrStrapRef,
    dragging: vrDragging,
    guardClick: vrGuardClick,
    handlers: vrHandlers,
  } = vrSwing;
  const {
    swingRef: guideSwingRef,
    strapRef: guideStrapRef,
    dragging: guideDragging,
    guardClick: guideGuardClick,
    handlers: guideHandlers,
  } = guideSwing;

  function closePanel() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !trigger.current?.contains(event.target) &&
        !panel.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") closePanel();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function openChat() {
    closePanel();
    onOpenMorocco();
  }

  return (
    <>
      {experienceCityId && (
        <Link
          className={`guide-pass guide-pass--vr${vrDragging ? " is-dragging" : ""}`}
          to={`/experience/${experienceCityId}`}
          aria-label={t.experience.start}
          title={t.experience.start}
          draggable={false}
          {...vrHandlers}
          onClick={(event) => {
            if (vrGuardClick(event)) return;
            if (
              !onOpenExperience ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            onOpenExperience(experienceCityId);
          }}
        >
          <span ref={vrSwingRef} className="guide-pass__swing">
            <span ref={vrStrapRef} className="guide-pass__strap" aria-hidden="true" />
            <span className="guide-pass__card">
              <ZellijRosette tile={34} className="text-[#006233]" opacity={0.25} />
              <span className="guide-pass__visor" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none" strokeLinejoin="round">
                  <path d="M13 28 20 14Q32 9 44 14L51 28" stroke="#104538" strokeWidth="4" />
                  <path
                    d="M5 28Q6 21 14 21H50Q58 21 59 28L60 42Q60 49 53 49H42L35 42Q32 39 29 42L22 49H11Q4 49 4 42Z"
                    fill="#173c32"
                    stroke="#dca961"
                    strokeWidth="2"
                  />
                  <path
                    d="M12 34V30Q12 28 16 28H34"
                    stroke="#fff5de"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="49" cy="31" r="3" fill="#ff6363" />
                </svg>
              </span>
              <span className="guide-pass__label text-center" dir="ltr">
                VR · 360°
              </span>
              <span className="guide-pass__icon">
                <ArrowUpRight />
              </span>
            </span>
          </span>
        </Link>
      )}
      <button
        ref={trigger}
        type="button"
        onClick={(event) => {
          if (guideGuardClick(event)) return;
          setOpen((value) => !value);
        }}
        aria-expanded={open}
        aria-controls={open ? "hero-guide-panel" : undefined}
        aria-label={t.hero.guideHead}
        title={t.hero.guideHead}
        className={`guide-pass${guideDragging ? " is-dragging" : ""}`}
        {...guideHandlers}
      >
        <span ref={guideSwingRef} className="guide-pass__swing">
          <span ref={guideStrapRef} className="guide-pass__strap" aria-hidden="true" />
          <span className="guide-pass__card">
            <ZellijRosette tile={34} className="text-[#006233]" opacity={0.25} />
            <picture>
              <source
                srcSet={`${heroGuideHeadArtworkTiny} 96w, ${heroGuideHeadArtworkSmall} 192w, ${heroGuideHeadArtwork} 512w`}
                sizes="(min-width: 1024px) 63px, (min-width: 640px) 51px, 41px"
                type="image/webp"
              />
              <img
                src={heroGuideHeadArtworkPng}
                alt=""
                draggable={false}
                width={96}
                height={96}
                decoding="async"
              />
            </picture>
            <span className="guide-pass__label">{t.hero.guideHead}</span>
            <span className="guide-pass__icon">{open ? <X /> : <MessageCircle />}</span>
          </span>
        </span>
      </button>
      {open ? (
        <div
          ref={panel}
          id="hero-guide-panel"
          style={{ transformOrigin: "bottom right" }}
          className="guide-preview guide-preview-enter fixed bottom-4 right-4 z-40 w-[min(19rem,calc(100vw-2rem))] sm:bottom-6 sm:right-6"
        >
          <div className="relative">
            <button
              type="button"
              onClick={openChat}
              aria-label={t.hero.guideCta}
              className="group block w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              <span className="relative z-10 block rounded-[1.3rem] rounded-es-md border border-border bg-card p-4 pr-12 shadow-lg transition group-hover:border-terracotta/35">
                <span className="flex items-center gap-1.5 font-sans text-[0.55rem] font-bold uppercase tracking-[0.16em] text-terracotta">
                  <MoroccanStar className="size-3" strokeWidth={2.2} />
                  {t.hero.guideEyebrow}
                </span>
                <span className="mt-1 block font-display text-xl font-semibold leading-tight">
                  {t.hero.guideTitle}
                </span>
                <span className="mt-1.5 block text-xs leading-5 text-muted-foreground">
                  {t.hero.guideBody}
                </span>
              </span>

              <span className="relative block aspect-[3/4] max-h-[48dvh] overflow-hidden rounded-t-[9rem] rounded-b-[1.6rem] border border-border bg-ink-solid shadow-xl transition-transform duration-500 group-hover:-translate-y-1">
                <span className="block size-full transition-transform duration-700 group-hover:scale-[1.04]">
                  <img
                    src={heroGuideArtwork}
                    alt=""
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    className="guide-preview-img size-full select-none object-cover object-[50%_8%]"
                  />
                </span>
                <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(15,13,12,0.6),transparent_42%)]" />
                <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-full bg-cream px-4 py-3 text-xs font-bold text-ink-solid shadow-sm">
                  {t.hero.guideCta}
                  <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={closePanel}
              aria-label={t.common.close}
              className="absolute right-3 top-3 z-20 grid size-7 place-items-center rounded-full border border-border bg-card/90 text-muted-foreground shadow-sm backdrop-blur transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
