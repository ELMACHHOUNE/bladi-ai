import { ArrowDown } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { TextReveal } from "@/components/effects/TextReveal";
import { useLanguage } from "@/i18n/LanguageProvider";
import { ZellijRosette } from "@/components/ZellijPattern";
import { useMediaQuery, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import type { CityEntry } from "@/types";
import "./HowItWorks.css";

const FolderFloat = lazy(() => import("@/components/FolderFloat"));

interface HowItWorksProps {
  secondary?: boolean;
  cities: CityEntry[];
  onSelect: (id: string) => void;
}

export function HowItWorks({ cities, onSelect, secondary }: HowItWorksProps) {
  const Heading=secondary?'h2':'h1';
  const { t, language } = useLanguage();
  const compact = useMediaQuery("(max-width: 480px)");
  const hover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduce = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [showFolder, setShowFolder] = useState(false);
  const items = cities.filter((city) => city.featured).slice(0, 5)
    .map((city) => ({ label: city.names[language], value: city.id }));

  useEffect(() => {
    if (showFolder) return;
    const stage = stageRef.current;
    if (!stage) return;
    if (typeof IntersectionObserver === "undefined") {
      setShowFolder(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShowFolder(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [showFolder]);

  return (
    <section
      id="how-it-works"
      className="atlas relative scroll-mt-24"
    >
      <ZellijRosette className="landing-zellige text-cream" tile={124} opacity={0.11} />
      <div className="container-page atlas-layout relative">
          <div>
            <p className="editorial-kicker">{t.hero.eyebrow}</p>
            <Heading className="mt-5 font-display text-[clamp(2.7rem,5.6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.04em] rtl:tracking-normal rtl:leading-tight">
              <TextReveal as="span" text={t.hero.titleLead} className="block" />
              <TextReveal as="span" text={t.hero.titleMiddle} className="block" delay={0.08} />
              <TextReveal
                as="span"
                text={t.hero.titleAccent}
                className="block italic text-[#e0393f]"
                delay={0.16}
              />
            </Heading>
            <p className="mt-6 max-w-xl text-sm leading-7 text-cream/85 sm:text-base">
              {t.hero.description}
            </p>
            <div className="mt-6 flex max-w-xl items-center justify-between gap-2 divide-x divide-cream/25 border-y border-cream/20 py-4 rtl:divide-x-reverse">
              {[t.hero.statsDestinations, t.hero.statsLanguages, t.hero.statsVoices].map((label) => (
                <span
                  key={label}
                  className="flex-1 text-center text-[0.64rem] font-semibold leading-4 sm:text-xs"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div ref={stageRef} className="atlas-stage">
            {showFolder && items.length > 0 && (
              <Suspense fallback={null}>
                <FolderFloat
                  key={`${language}-${compact}`}
                  items={items}
                  label={t.hero.folder}
                  sublabel={t.hero.folderHint}
                  trigger={hover ? "hover" : "click"}
                  onSelect={onSelect}
                  physics={!reduce}
                  width={compact ? 208 : 260}
                  height={compact ? 146 : 182}
                  spread={compact ? 137 : 178}
                  lift={58}
                  folderColor="#8f1d22"
                  frontColor="#c1272d"
                  paperColor="#fff4dc"
                  labelColor="#fff4dc"
                  itemColor="#fff4dc"
                  itemTextColor="#7a1a1e"
                />
              </Suspense>
            )}
            <a href="#cities" className="relative mt-9 inline-flex items-center gap-2 border-b border-cream/40 pb-1 text-sm hover:text-[#ffca78]">
              {t.featured.seeAll} <ArrowDown size={15} />
            </a>
          </div>
      </div>
    </section>
  );
}
