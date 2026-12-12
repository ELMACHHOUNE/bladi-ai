import { ArrowUpRight, Headset, Sparkles } from "lucide-react";

import { getPortraitAsset } from "@/data/characters";
import { useLanguage } from "@/i18n/LanguageProvider";
import { format } from "@/lib/utils";
import type { CityEntry } from "@/types";

interface FeaturedCitiesProps {
  cities: CityEntry[];
  loading: boolean;
  onSelect: (cityId: string) => void;
  experienceCityId: string | null;
  onOpenExperience: (cityId: string) => void;
}

function knowledgeLabel(
  entry: CityEntry,
  labels: { verified: string; curated: string; unverified: string },
) {
  if (entry.knowledge_status === "curated_verified") return labels.verified;
  if (entry.knowledge_status === "curated") return labels.curated;
  return labels.unverified;
}

function CityCard({
  city,
  onSelect,
  experienceCityId,
  onOpenExperience,
}: {
  city: CityEntry;
  onSelect: (cityId: string) => void;
  experienceCityId: string | null;
  onOpenExperience: (cityId: string) => void;
}) {
  const { language, t } = useLanguage();
  const asset = getPortraitAsset(city.id);
  const name = city.names[language];
  const persona = city.persona.name[language];
  const tagline = city.tagline[language];
  const immersive = city.id === experienceCityId;
  const label = knowledgeLabel(city, {
    verified: t.featured.knowledgeVerified,
    curated: t.featured.knowledgeCurated,
    unverified: t.featured.knowledgeUnverified,
  });

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card transition duration-300 hover:-translate-y-1 hover:border-terracotta/30 hover:shadow-[0_24px_60px_-40px_rgba(27,27,47,0.6)]">
      <button
        type="button"
        onClick={() => onSelect(city.id)}
        className="absolute inset-0 z-20 rounded-[1.5rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        aria-label={format(t.featured.open, { city: name })}
      />
      <div className="relative h-48 overflow-hidden rounded-t-[1.45rem] rounded-b-[2.5rem] bg-cream-deep sm:h-52">
        <div className="absolute inset-x-0 bottom-0 top-0 bg-[radial-gradient(ellipse_at_50%_88%,color-mix(in_srgb,var(--saffron)_18%,transparent),transparent_62%)]" />
        {asset ? (
          <img
            src={asset.svg}
            alt={format(t.featured.imageAlt, { name: persona, city: name })}
            className="absolute inset-x-0 bottom-0 mx-auto h-[104%] w-auto max-w-none object-contain object-bottom transition duration-500 group-hover:-translate-y-1 group-hover:scale-[1.03]"
            loading="lazy"
            draggable={false}
          />
        ) : (
          <Sparkles className="absolute inset-0 m-auto size-16 text-terracotta/20" />
        )}
        <span className="absolute start-3 top-3 rounded-full border border-border/80 bg-background/85 px-2 py-1 font-sans text-[0.52rem] font-bold uppercase tracking-[0.13em] text-muted-foreground backdrop-blur">
          {label}
        </span>
        {immersive ? (
          <button
            type="button"
            onClick={() => onOpenExperience(city.id)}
              className="absolute end-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-full bg-ink-solid/90 px-2.5 py-1 font-sans text-[0.52rem] font-bold uppercase tracking-[0.12em] text-cream shadow-sm backdrop-blur transition hover:bg-ink-solid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label={`${t.experience.badge} — ${name}`}
          >
            <Headset className="size-3 text-saffron" />
            {t.experience.badge}
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="font-sans text-[0.56rem] font-bold uppercase tracking-[0.18em] text-terracotta">
          {persona}
        </p>
        <h3 className="mt-1 font-display text-2xl font-semibold tracking-[-0.025em]">{name}</h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted-foreground">{tagline}</p>
        <span className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 font-sans text-[0.62rem] font-semibold text-foreground">
          {format(t.featured.cta, { name: persona })}
          <ArrowUpRight className="size-3.5 text-terracotta transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
        </span>
      </div>
    </article>
  );
}

export function FeaturedCities({
  cities,
  loading,
  onSelect,
  experienceCityId,
  onOpenExperience,
}: FeaturedCitiesProps) {
  const { t } = useLanguage();
  const featured = cities.filter((city) => city.featured).slice(0, 5);

  return (
    <section id="featured" className="section-pad scroll-mt-24 border-t border-border/60">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-kicker">{t.featured.eyebrow}</p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[0.98] tracking-[-0.035em] rtl:tracking-normal">
              {t.featured.title}
            </h2>
          </div>
          <div className="max-w-md sm:text-end">
            <p className="text-sm leading-7 text-muted-foreground">{t.featured.description}</p>
            <a
              href="#cities"
              className="mt-3 inline-flex items-center gap-1.5 font-sans text-[0.64rem] font-bold uppercase tracking-[0.12em] text-terracotta transition hover:text-foreground"
            >
              {t.featured.seeAll}
              <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
            </a>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
          {loading
            ? Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[22rem] animate-pulse rounded-[1.5rem] border border-border bg-muted/60"
                />
              ))
            : featured.map((city) => (
                <CityCard
                  key={city.id}
                  city={city}
                  onSelect={onSelect}
                  experienceCityId={experienceCityId}
                  onOpenExperience={onOpenExperience}
                />
              ))}
        </div>

        {!loading && featured.length === 0 ? (
          <p className="mt-8 text-sm text-muted-foreground">{t.errors.catalog}</p>
        ) : null}

        <div className="mt-6 flex items-center gap-2 font-sans text-[0.6rem] text-muted-foreground">
          <Sparkles className="size-3 text-terracotta" />
          {t.footer.sourceNote}
        </div>
      </div>
    </section>
  );
}
