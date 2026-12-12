import { ArrowDown, ArrowUpRight, Compass, Headset, Sparkles } from "lucide-react";

import { FadeIn } from "@/components/effects/TextReveal";
import { Magnetic } from "@/components/effects/Magnetic";
import { MapCanvas } from "@/components/MapCanvas";
import { ZellijPattern } from "@/components/ZellijPattern";
import { Button } from "@/components/ui/button";
import { heroGuideArtwork } from "@/data/characters";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import type { CityEntry } from "@/types";

interface HeroProps {
  cities: CityEntry[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectCity: (cityId: string) => void;
  onOpenMorocco: () => void;
  experienceCityId: string | null;
  onOpenExperience: (cityId: string) => void;
  className?: string;
}

export function Hero({
  cities,
  loading,
  error,
  onRetry,
  onSelectCity,
  onOpenMorocco,
  experienceCityId,
  onOpenExperience,
  className,
}: HeroProps) {
  const { t } = useLanguage();

  return (
    <section
      id="top"
      className={cn(
        "relative flex min-h-[100svh] flex-col overflow-hidden pb-5 pt-20 sm:pt-24",
        className,
      )}
    >
      <ZellijPattern className="text-zellij" opacity={0.035} tile={88} />
      <div className="pointer-events-none absolute -left-40 top-1/3 size-[34rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--saffron)_12%,transparent),transparent_68%)]" />
      <div className="pointer-events-none absolute -right-52 bottom-0 size-[38rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--terracotta)_9%,transparent),transparent_70%)]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-0 hidden w-[28%] bg-[radial-gradient(ellipse_at_left,color-mix(in_srgb,var(--foreground)_12%,transparent),transparent_72%)] blur-3xl sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[28%] bg-[radial-gradient(ellipse_at_right,color-mix(in_srgb,var(--foreground)_12%,transparent),transparent_72%)] blur-3xl sm:block"
      />

      <div className="container-page relative flex flex-1 flex-col items-center justify-center gap-6 sm:gap-8">
        <FadeIn className="relative z-0 mx-auto w-full max-w-[min(100%,calc(100svh_-_12rem),48rem)]">
          <div className="pointer-events-none absolute inset-x-[10%] bottom-[6%] top-[2%] rounded-t-full border border-border/50" />
          <div className="relative">
            <MapCanvas
              cities={cities}
              onSelect={onSelectCity}
              loading={loading}
              error={error}
              onRetry={onRetry}
              experienceCityId={experienceCityId}
              onOpenExperience={onOpenExperience}
              className="pt-3"
            />
          </div>
        </FadeIn>

        <FadeIn
          delay={0.24}
          className="absolute inset-y-0 right-0 z-20 hidden w-[15.5rem] items-center xl:flex"
        >
          <button
            type="button"
            onClick={onOpenMorocco}
            aria-label={t.hero.guideCta}
            className="group block w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <span className="relative z-10 ms-4 block max-w-[13.5rem] rounded-[1.3rem] rounded-es-md border border-border bg-card p-4 shadow-[0_18px_40px_-30px_rgba(27,27,47,0.55)] transition group-hover:border-terracotta/35">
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
              <img
                src={heroGuideArtwork}
                alt=""
                draggable={false}
                className="size-full select-none object-cover object-[50%_8%] transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(15,13,12,0.6),transparent_42%)]" />
              <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-full bg-cream px-3 py-2 font-sans text-[0.58rem] font-bold uppercase tracking-[0.1em] text-ink shadow-sm">
                {t.hero.guideCta}
                <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
              </span>
            </span>
          </button>
        </FadeIn>

        <FadeIn delay={0.16} className="relative z-10 w-full">
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-3">
            <Magnetic strength={7}>
              <Button onClick={onOpenMorocco} size="lg" className="group gap-2">
                <Compass className="size-4 transition-transform duration-300 group-hover:rotate-45" />
                {t.hero.start}
              </Button>
            </Magnetic>
            {experienceCityId ? (
              <Button
                onClick={() => onOpenExperience(experienceCityId)}
                size="lg"
                variant="secondary"
                className="group gap-2 border-terracotta/35 text-terracotta hover:border-terracotta/60"
              >
                <Headset className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
                {t.experience.start}
              </Button>
            ) : null}
          </div>
        </FadeIn>
      </div>

      <div className="container-page relative mt-4 flex items-center justify-center">
        <a
          href="#how-it-works"
          className="flex items-center gap-1.5 font-sans text-[0.6rem] font-bold uppercase tracking-[0.12em] text-terracotta transition hover:text-foreground"
        >
          {t.hero.scroll}
          <ArrowDown className="size-3" />
        </a>
      </div>
    </section>
  );
}
