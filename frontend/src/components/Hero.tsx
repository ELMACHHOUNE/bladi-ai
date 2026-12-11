import { ArrowDown, ArrowUpRight, Compass, Headset, Search, Sparkles } from "lucide-react";

import { FadeIn, TextReveal } from "@/components/effects/TextReveal";
import { Magnetic } from "@/components/effects/Magnetic";
import { GuideAvatar } from "@/components/GuideAvatar";
import { MapCanvas } from "@/components/MapCanvas";
import { ZellijPattern, ZellijStar } from "@/components/ZellijPattern";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import type { CityEntry } from "@/types";

interface HeroProps {
  cities: CityEntry[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectCity: (cityId: string) => void;
  onSearch: () => void;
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
  onSearch,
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
        "relative overflow-hidden pb-8 pt-24 sm:pt-28 lg:min-h-[100svh] lg:pb-5 lg:pt-28",
        className,
      )}
    >
      <ZellijPattern className="text-zellij" opacity={0.035} tile={88} />
      <div className="pointer-events-none absolute -left-40 top-1/3 size-[34rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--saffron)_12%,transparent),transparent_68%)]" />
      <div className="pointer-events-none absolute -right-52 bottom-0 size-[38rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--terracotta)_9%,transparent),transparent_70%)]" />

      <div className="container-page relative">
        <div className="grid min-w-0 grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.18fr)] lg:gap-10 xl:gap-16">
          <div className="relative z-10 mx-auto w-full min-w-0 max-w-xl lg:mx-0">
            <FadeIn>
              <p className="editorial-kicker">{t.hero.eyebrow}</p>
            </FadeIn>

            <h1 className="mt-4 font-display text-[clamp(3.2rem,7vw,5.7rem)] font-semibold leading-[0.9] tracking-[-0.045em] rtl:tracking-normal">
              <TextReveal as="span" text={t.hero.titleLead} className="block" />
              <TextReveal as="span" text={t.hero.titleMiddle} className="block" delay={0.08} />
              <TextReveal
                as="span"
                text={t.hero.titleAccent}
                className="block italic text-terracotta"
                delay={0.16}
              />
            </h1>

            <FadeIn delay={0.2}>
              <p className="mt-5 max-w-lg text-[0.95rem] leading-7 text-muted-foreground sm:text-base">
                {t.hero.description}
              </p>
            </FadeIn>

            <FadeIn delay={0.28}>
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Magnetic strength={7}>
                  <Button onClick={onOpenMorocco} size="lg" className="group gap-2">
                    <Compass className="size-4 transition-transform duration-300 group-hover:rotate-45" />
                    {t.hero.start}
                  </Button>
                </Magnetic>
                <Button onClick={onSearch} size="lg" variant="secondary" className="gap-2">
                  <Search className="size-4" />
                  {t.hero.find}
                </Button>
                {experienceCityId ? (
                  <Button
                    onClick={() => onOpenExperience(experienceCityId)}
                    size="lg"
                    variant="ghost"
                    className="group gap-2 border border-dashed border-terracotta/40 text-terracotta hover:border-terracotta/60"
                  >
                    <Headset className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
                    {t.experience.start}
                  </Button>
                ) : null}
              </div>
            </FadeIn>

            <FadeIn delay={0.34}>
              <button
                type="button"
                onClick={onOpenMorocco}
                className="group mt-5 flex w-full max-w-md items-center gap-3 rounded-[1.4rem] border border-border bg-card/65 p-2.5 text-start transition hover:border-terracotta/35 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <GuideAvatar
                  name="Halqa"
                  variant="main"
                  size="md"
                  decorative
                  className="border-terracotta/20"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 font-sans text-[0.58rem] font-bold uppercase tracking-[0.16em] text-terracotta">
                    <Sparkles className="size-2.5" />
                    {t.hero.guideEyebrow}
                  </span>
                  <span className="mt-0.5 block font-display text-base font-semibold">
                    {t.hero.guideTitle}
                  </span>
                  <span className="line-clamp-2 block font-sans text-xs leading-snug text-muted-foreground">
                    {t.hero.guideBody}
                  </span>
                </span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground transition group-hover:border-terracotta/30 group-hover:text-terracotta">
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>
              </button>
            </FadeIn>

            <FadeIn delay={0.4}>
              <div className="mt-6 grid max-w-md grid-cols-3 divide-x divide-border border-y border-border/70 py-3 rtl:divide-x-reverse">
                {[t.hero.statsDestinations, t.hero.statsLanguages, t.hero.statsVoices].map(
                  (label) => (
                    <span
                      key={label}
                      className="px-2 text-center font-sans text-[0.56rem] font-semibold uppercase leading-4 tracking-[0.09em] text-muted-foreground first:ps-0 last:pe-0 sm:text-[0.6rem]"
                    >
                      {label}
                    </span>
                  ),
                )}
              </div>
            </FadeIn>

            <FadeIn delay={0.46}>
              <p className="mt-4 flex max-w-md items-start gap-1.5 font-sans text-[0.6rem] leading-relaxed text-muted-foreground">
                <Sparkles className="mt-0.5 size-3 shrink-0 text-terracotta" />
                {t.hero.disclosure}
              </p>
            </FadeIn>
          </div>

          <FadeIn delay={0.16} className="relative z-0 mx-auto w-full min-w-0 max-w-[43rem]">
            <div className="pointer-events-none absolute inset-x-[10%] bottom-[6%] top-[2%] rounded-t-full border border-border/50" />
            <div className="relative">
              <span className="pointer-events-none absolute -left-2 top-[37%] z-0 hidden -rotate-90 font-sans text-[0.55rem] font-semibold uppercase tracking-[0.28em] text-muted-foreground/70 xl:block">
                Atlantic · Atlas · Sahara
              </span>
              <div className="absolute -top-1 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 shadow-sm">
                <ZellijStar className="size-3 text-terracotta" />
                <span className="whitespace-nowrap font-sans text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {t.hero.mapBadge}
                </span>
              </div>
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

            <div className="mt-1 flex items-center justify-between gap-3 px-2">
              <span className="flex items-center gap-2 font-sans text-[0.6rem] font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-terracotta motion-safe:animate-pulse" />
                {t.hero.mapHint}
              </span>
            </div>
          </FadeIn>
        </div>

        <div className="mt-7 flex items-center justify-between border-t border-border/60 pt-3 lg:mt-5">
          <span className="font-sans text-[0.56rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            HALQA · 2026
          </span>
          <a
            href="#how-it-works"
            className="flex items-center gap-1.5 font-sans text-[0.6rem] font-bold uppercase tracking-[0.12em] text-terracotta transition hover:text-foreground"
          >
            {t.hero.scroll}
            <ArrowDown className="size-3" />
          </a>
        </div>
      </div>
    </section>
  );
}
