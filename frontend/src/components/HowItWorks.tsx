import { ArrowRight, Compass, Map, MessageCircle, Sparkles } from "lucide-react";

import { TextReveal } from "@/components/effects/TextReveal";
import { ZellijStar } from "@/components/ZellijPattern";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

interface HowItWorksProps {
  className?: string;
}

const icons = [Map, MessageCircle, Sparkles] as const;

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

        <div className="mt-12 border-t border-border/60 pt-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="editorial-kicker">{t.how.eyebrow}</p>
              <h2 className="mt-3 max-w-xl font-display text-[clamp(1.8rem,3.2vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.03em] rtl:tracking-normal">
                {t.how.title}
              </h2>
            </div>
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <p className="max-w-md text-sm leading-6 text-muted-foreground lg:text-end">
                {t.how.description}
              </p>
              <Button asChild variant="outline" className="gap-2">
                <a href="#top">
                  <Compass className="size-4" />
                  {t.how.cta}
                  <ArrowRight className="size-3.5 rtl:rotate-180" />
                </a>
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-px overflow-hidden rounded-[1.6rem] border border-border bg-border md:grid-cols-3">
            {t.how.steps.map((step, index) => {
              const Icon = icons[index] ?? Sparkles;
              return (
                <article
                  key={step.label}
                  className="group relative flex flex-col bg-card p-6 transition-colors hover:bg-card/70 sm:p-7"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-sans text-[0.58rem] font-bold uppercase tracking-[0.2em] text-terracotta">
                      {step.label}
                    </span>
                    <span className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition group-hover:border-terracotta/30 group-hover:text-terracotta">
                      <Icon className="size-4" />
                    </span>
                  </div>
                  <h3 className="mt-8 font-display text-2xl font-semibold leading-tight tracking-[-0.02em]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.body}</p>
                  <ZellijStar className="absolute bottom-5 end-5 size-7 text-zellij/[0.07] transition-transform duration-500 group-hover:rotate-45" />
                </article>
              );
            })}
          </div>

          <p className="mt-5 flex items-center justify-center gap-2 text-center font-sans text-[0.62rem] leading-relaxed text-muted-foreground">
            <Sparkles className="size-3 text-terracotta" />
            {t.how.note}
          </p>
        </div>
      </div>
    </section>
  );
}
