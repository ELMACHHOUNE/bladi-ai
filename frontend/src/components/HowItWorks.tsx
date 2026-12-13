import { ArrowDown } from "lucide-react";

import { TextReveal } from "@/components/effects/TextReveal";
import { useLanguage } from "@/i18n/LanguageProvider";
import FolderFloat from "@/components/FolderFloat";
import { ZellijRosette } from "@/components/ZellijPattern";
import { useMediaQuery, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import type { CityEntry } from "@/types";
import "./HowItWorks.css";

interface HowItWorksProps {
  cities: CityEntry[];
  onSelect: (id: string) => void;
}

export function HowItWorks({ cities, onSelect }: HowItWorksProps) {
  const { t, language } = useLanguage();
  const compact = useMediaQuery("(max-width: 480px)");
  const hover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduce = usePrefersReducedMotion();
  const items = cities.filter((city) => city.featured).slice(0, 5)
    .map((city) => ({ label: city.names[language], value: city.id }));

  return (
    <section
      id="how-it-works"
      className="atlas relative scroll-mt-24"
    >
      <ZellijRosette className="landing-zellige text-cream" tile={124} opacity={0.11} />
      <div className="container-page atlas-layout relative">
          <div>
            <p className="editorial-kicker">{t.hero.eyebrow}</p>
            <h1 className="mt-5 font-display text-[clamp(2.7rem,5.6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.04em] rtl:tracking-normal rtl:leading-tight">
              <TextReveal as="span" text={t.hero.titleLead} className="block" />
              <TextReveal as="span" text={t.hero.titleMiddle} className="block" delay={0.08} />
              <TextReveal
                as="span"
                text={t.hero.titleAccent}
                className="block italic text-[#ffca78]"
                delay={0.16}
              />
            </h1>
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
          <div className="atlas-stage">
            {items.length > 0 && (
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
                folderColor="#b76828"
                frontColor="#efad53"
                paperColor="#fff4dc"
                labelColor="#302314"
                itemColor="#fff4dc"
                itemTextColor="#103934"
              />
            )}
            <a href="#cities" className="relative mt-9 inline-flex items-center gap-2 border-b border-cream/40 pb-1 text-sm hover:text-[#ffca78]">
              {t.featured.seeAll} <ArrowDown size={15} />
            </a>
          </div>
      </div>
    </section>
  );
}
