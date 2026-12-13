import { lazy, Suspense, useState } from "react";
import { ArrowUpRight, Headset, Sparkles } from "lucide-react";

import { getPortraitAsset } from "@/data/characters";
import { useLanguage } from "@/i18n/LanguageProvider";
import { format } from "@/lib/utils";
import type { CityEntry } from "@/types";

const Lanyard = lazy(() => import("@/components/Lanyard"));

function detectWebgl2() {
  if (typeof document === "undefined") return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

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
  const { language, t } = useLanguage();
  const [supportsWebgl] = useState(detectWebgl2);
  const [activeId, setActiveId] = useState<string | null>(null);
  const featured = cities.filter((city) => city.featured).slice(0, 5);
  const portraits = featured.filter((city) => getPortraitAsset(city.id)?.hasArtwork);
  const activeCity =
    portraits.find((city) => city.id === activeId) ?? portraits[0] ?? featured[0];
  const activePortrait = activeCity ? getPortraitAsset(activeCity.id) : null;
  const activeName = activeCity ? activeCity.names[language] : "";
  const activePersona = activeCity ? activeCity.persona.name[language] : "";
  const activeTagline = activeCity ? activeCity.tagline[language] : "";
  const immersive = activeCity ? activeCity.id === experienceCityId : false;
  const activeLabel = activeCity
    ? knowledgeLabel(activeCity, {
        verified: t.featured.knowledgeVerified,
        curated: t.featured.knowledgeCurated,
        unverified: t.featured.knowledgeUnverified,
      })
    : "";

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

        <div className="mt-8">
          {loading ? (
            <div className="h-[clamp(420px,60vh,600px)] animate-pulse rounded-[2rem] border border-border bg-muted/50" />
          ) : featured.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.errors.catalog}</p>
          ) : supportsWebgl && portraits.length > 0 && activeCity && activePortrait ? (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center">
              <article className="featured-lanyard relative mx-auto w-full max-w-[420px]">
                <div className="featured-lanyard__stage">
                  <Suspense
                    fallback={
                      <div className="h-full w-full animate-pulse rounded-[2rem] bg-muted/30" />
                    }
                  >
                    <Lanyard
                      frontImage={activePortrait.png}
                      imageFit="contain"
                      cardColor="#f4ecdd"
                      orientation="portrait"
                      finish="glossy"
                      cornerRadius={0.32}
                      size={0.58}
                      anchor="center"
                      strapLength={0.48}
                      strapColor="#1b1b2f"
                      strapWidth={0.62}
                      metal="gold"
                      gravity={1}
                      damping={0.62}
                      elasticity={0.5}
                      breeze={0.32}
                      interactive
                      intro
                    />
                  </Suspense>
                </div>
              </article>

              <div aria-live="polite">
                <p className="font-sans text-[0.6rem] font-bold uppercase tracking-[0.18em] text-terracotta">
                  {activePersona}
                </p>
                <h3 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-none tracking-[-0.03em]">
                  {activeName}
                </h3>
                <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
                  {activeTagline}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-border/80 bg-card px-2.5 py-1 font-sans text-[0.55rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    {activeLabel}
                  </span>
                  {immersive ? (
                    <button
                      type="button"
                      onClick={() => onOpenExperience(activeCity.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-sans text-[0.55rem] font-bold uppercase tracking-[0.12em] text-foreground transition hover:border-terracotta/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={`${t.experience.badge} — ${activeName}`}
                    >
                      <Headset className="size-3 text-terracotta" />
                      {t.experience.badge}
                    </button>
                  ) : null}
                </div>

                <div className="mt-6">
                  <p className="font-sans text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {t.featured.carouselHint}
                  </p>
                  <div
                    className="mt-3 flex flex-wrap gap-2"
                    role="group"
                    aria-label={t.featured.carouselAria}
                  >
                    {portraits.map((city) => {
                      const asset = getPortraitAsset(city.id);
                      if (!asset) return null;
                      const isActive = city.id === activeCity.id;
                      const name = city.names[language];
                      return (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => setActiveId(city.id)}
                          aria-pressed={isActive}
                          aria-label={format(t.featured.open, { city: name })}
                          title={name}
                          className={`group relative h-16 w-12 overflow-hidden rounded-lg border bg-cream-deep transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isActive
                              ? "border-terracotta ring-1 ring-terracotta/30"
                              : "border-border/80 hover:border-terracotta/40"
                          }`}
                        >
                          <img
                            src={asset.png}
                            alt={format(t.featured.imageAlt, {
                              name: city.persona.name[language],
                              city: name,
                            })}
                            className="absolute inset-x-0 bottom-0 mx-auto h-[105%] w-auto max-w-none object-contain object-bottom transition duration-300 group-hover:-translate-y-0.5"
                            loading="lazy"
                            draggable={false}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelect(activeCity.id)}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink-solid px-5 py-2.5 font-sans text-[0.66rem] font-semibold text-cream shadow-[0_14px_30px_-20px_rgba(27,27,47,0.9)] transition hover:bg-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {format(t.featured.cta, { name: activePersona })}
                  <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
              {featured.map((city) => (
                <CityCard
                  key={city.id}
                  city={city}
                  onSelect={onSelect}
                  experienceCityId={experienceCityId}
                  onOpenExperience={onOpenExperience}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center gap-2 font-sans text-[0.6rem] text-muted-foreground">
          <Sparkles className="size-3 text-terracotta" />
          {t.footer.sourceNote}
        </div>
      </div>
    </section>
  );
}
