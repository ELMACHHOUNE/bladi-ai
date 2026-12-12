import { ArrowUpRight, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { heroGuideArtwork, heroGuideHeadArtwork, heroGuideHeadArtworkSvg } from "@/data/characters";
import { useLanguage } from "@/i18n/LanguageProvider";

interface GuideLauncherProps {
  onOpenMorocco: () => void;
}

export function GuideLauncher({ onOpenMorocco }: GuideLauncherProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  function openChat() {
    setOpen(false);
    onOpenMorocco();
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open ? (
          <motion.div
            key="guide-launcher-panel"
            id="hero-guide-panel"
            initial={{ opacity: 0, y: 72, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 48, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            style={{ transformOrigin: "bottom right" }}
            className="w-[min(19rem,calc(100vw-2rem))]"
          >
            <div className="relative">
              <button
                type="button"
                onClick={openChat}
                aria-label={t.hero.guideCta}
                className="group block w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <span className="relative z-10 ms-4 block rounded-[1.3rem] rounded-es-md border border-border bg-card p-4 shadow-[0_18px_40px_-30px_rgba(27,27,47,0.55)] transition group-hover:border-terracotta/35">
                  <span className="flex items-center gap-1.5 font-sans text-[0.55rem] font-bold uppercase tracking-[0.16em] text-terracotta">
                    <Sparkles className="size-3" />
                    {t.hero.guideEyebrow}
                  </span>
                  <span className="mt-1 block font-display text-xl font-semibold leading-tight">
                    {t.hero.guideTitle}
                  </span>
                  <span className="mt-1.5 block text-xs leading-5 text-muted-foreground">
                    {t.hero.guideBody}
                  </span>
                </span>

                <span className="relative block aspect-[3/4] overflow-hidden rounded-t-[9rem] rounded-b-[1.6rem] border border-border bg-ink shadow-[0_30px_60px_-38px_rgba(27,27,47,0.75)] transition-transform duration-500 group-hover:-translate-y-1">
                  <span className="block size-full transition-transform duration-700 group-hover:scale-[1.04]">
                    <motion.img
                      src={heroGuideArtwork}
                      alt=""
                      draggable={false}
                      initial={{ y: "16%" }}
                      animate={{ y: "0%" }}
                      transition={{
                        duration: 0.6,
                        ease: [0.22, 1, 0.36, 1],
                        delay: 0.06,
                      }}
                      className="size-full select-none object-cover object-[50%_8%]"
                    />
                  </span>
                  <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(15,13,12,0.6),transparent_42%)]" />
                  <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-full bg-cream px-3 py-2 font-sans text-[0.58rem] font-bold uppercase tracking-[0.1em] text-ink shadow-sm">
                    {t.hero.guideCta}
                    <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.common.close}
                className="absolute right-3 top-3 z-20 grid size-7 place-items-center rounded-full border border-border bg-card/90 text-muted-foreground shadow-sm backdrop-blur transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="hero-guide-panel"
        aria-label={t.hero.guideHead}
        className="group flex items-center gap-2.5 rounded-full border border-border bg-card/95 py-1.5 pe-4 ps-1.5 shadow-[0_18px_44px_-24px_rgba(27,27,47,0.5)] backdrop-blur transition hover:border-terracotta/40 hover:shadow-[0_22px_52px_-24px_rgba(27,27,47,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_25%,var(--cream),var(--cream-deep))] ring-1 ring-border/70">
          <picture>
            <source srcSet={heroGuideHeadArtworkSvg} type="image/svg+xml" />
            <img
              src={heroGuideHeadArtwork}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="size-full scale-[1.22] select-none object-contain drop-shadow-[0_4px_8px_rgba(27,27,47,0.18)]"
            />
          </picture>
          <span className="absolute bottom-0.5 end-0.5 size-3 rounded-full bg-emerald-500 ring-2 ring-card motion-safe:animate-pulse" />
        </span>
        <span className="text-start">
          <span className="block font-display text-sm font-semibold leading-tight">Halqa</span>
          <span className="mt-0.5 flex items-center gap-1 font-sans text-[0.55rem] font-bold uppercase tracking-[0.14em] text-terracotta">
            <Sparkles className="size-2.5" />
            {t.hero.guideHead}
          </span>
        </span>
      </button>
    </div>
  );
}
