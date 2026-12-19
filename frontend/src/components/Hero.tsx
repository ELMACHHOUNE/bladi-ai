import { ArrowDown, Headset } from "lucide-react";
import { useEffect, useState } from "react";

import { FadeIn } from "@/components/effects/TextReveal";
import { Magnetic } from "@/components/effects/Magnetic";
import { MapCanvas } from "@/components/MapCanvas";
import WebThreads from "@/components/WebThreads";
import { MoroccanStar, ZellijMedallion, ZellijRosette } from "@/components/ZellijPattern";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useTheme } from "@/i18n/ThemeProvider";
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
  const { theme } = useTheme();
  const light = theme === "light";
  const [threadsReady, setThreadsReady] = useState(false);

  useEffect(() => {
    if (
      !window.matchMedia("(min-width: 768px)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    ) {
      return;
    }
    let idleId: number | null = null;
    let timerId: number | null = null;
    const start = () => setThreadsReady(true);
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(start, { timeout: 600 });
    } else {
      timerId = window.setTimeout(start, 180);
    }
    return () => {
      if (idleId !== null) window.cancelIdleCallback(idleId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  return (
    <section
      id="top"
      className={cn(
        "relative flex min-h-[100svh] flex-col overflow-hidden pb-5 pt-20 sm:pt-24",
        className,
      )}
    >
      <ZellijRosette className="landing-zellige text-zellij" tile={144} />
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

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[14%] bottom-[24%] sm:top-[10%] sm:bottom-[18%]">
        {threadsReady ? (
          <WebThreads
            colors={light
              ? ["#c1272d", "#c1272d", "#b92b32", "#006233", "#006233", "#007049"]
              : ["#ff3845", "#ff5559", "#ee3845", "#15bf77", "#32d886", "#00ad68"]}
            coreColor="#fbf3e4"
            lightMode={light}
            speed={0.16}
            frequency={6}
            spread={0.17}
            taper={0.82}
            thickness={1.35}
            opacity={light ? 0.5 : 0.52}
            brightness={0.62}
            depth={0.35}
            fade={0.12}
            mouseStrength={0.28}
            dpr={0.85}
            fps={30}
          />
        ) : null}
      </div>
      <div className="container-page relative flex flex-1 flex-col items-center justify-center gap-6 sm:gap-8">
        <FadeIn className="relative z-0 mx-auto w-full max-w-[min(100%,calc(100svh_-_12rem),48rem)]">
          <ZellijMedallion />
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

        <FadeIn delay={0.16} className="relative z-10 w-full">
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-3">
            <Magnetic strength={7}>
              <Button onClick={onOpenMorocco} size="lg" className="group gap-2">
                <MoroccanStar className="size-4 shrink-0 transition-transform duration-300 group-hover:rotate-12" strokeWidth={1.9} />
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
