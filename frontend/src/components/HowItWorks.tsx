import { Sparkles } from "lucide-react";

import { TextReveal } from "@/components/effects/TextReveal";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

interface HowItWorksProps {
  className?: string;
}

export function HowItWorks({ className }: HowItWorksProps) {
  const { t } = useLanguage();

  return (
    <section
      id="how-it-works"
      className={cn("section-pad scroll-mt-24 border-t border-border/60", className)}
    >
      <div className="container-page">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-12">
          <div>
            <p className="editorial-kicker">{t.hero.eyebrow}</p>
            <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.5rem,5.4vw,4.4rem)] font-semibold leading-[0.94] tracking-[-0.04em] rtl:tracking-normal">
              <TextReveal as="span" text={t.hero.titleLead} className="block" />
              <TextReveal as="span" text={t.hero.titleMiddle} className="block" delay={0.08} />
              <TextReveal
                as="span"
                text={t.hero.titleAccent}
                className="block italic text-emerald-ma"
                delay={0.16}
              />
            </h1>
          </div>

          <div className="flex flex-col items-start gap-5 lg:items-end">
            <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base lg:text-end">
              {t.hero.description}
            </p>
            <div className="grid w-full max-w-md grid-cols-3 divide-x divide-border border-y border-border/70 py-3 rtl:divide-x-reverse">
              {[t.hero.statsDestinations, t.hero.statsLanguages, t.hero.statsVoices].map((label) => (
                <span
                  key={label}
                  className="px-2 text-center font-sans text-[0.56rem] font-semibold uppercase leading-4 tracking-[0.09em] text-muted-foreground first:ps-0 last:pe-0 sm:text-[0.6rem]"
                >
                  {label}
                </span>
              ))}
            </div>
            <p className="flex max-w-md items-start gap-1.5 font-sans text-[0.6rem] leading-relaxed text-muted-foreground">
              <Sparkles className="mt-0.5 size-3 shrink-0 text-terracotta" />
              {t.hero.disclosure}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
