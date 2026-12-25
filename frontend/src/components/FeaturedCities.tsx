import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Headset, Sparkles } from "lucide-react";

import { ZellijRosette } from "@/components/ZellijPattern";
import { characterSrcSet, getPortraitAsset } from "@/data/characters";
import { useLanguage } from "@/i18n/LanguageProvider";
import { format } from "@/lib/utils";
import type { CityEntry } from "@/types";
import "./FeaturedCities.css";

const Lanyard = lazy(() => import("@/components/Lanyard"));

function detectWebgl2() {
  if (typeof document === "undefined") return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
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
          <picture className="contents">
            <source
              srcSet={characterSrcSet(asset, [160, 320, 480])}
              sizes="(min-width: 1280px) 210px, (min-width: 640px) 30vw, 44vw"
              type="image/webp"
            />
            <img
              src={asset.png}
              alt={format(t.featured.imageAlt, { name: persona, city: name })}
              width={480}
              height={720}
              className="absolute inset-x-0 bottom-0 mx-auto h-[104%] w-auto max-w-none object-contain object-bottom transition duration-500 group-hover:-translate-y-1 group-hover:scale-[1.03]"
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </picture>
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
  const [supportsWebgl, setSupportsWebgl] = useState<boolean | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lanyardReady, setLanyardReady] = useState(false);
  const lanyardRef = useRef<HTMLElement>(null);
  const featured = cities.filter((city) => city.featured).slice(0, 5);
  const portraits = featured.filter((city) => getPortraitAsset(city.id)?.hasArtwork);
  const activeCity = portraits.find((city) => city.id === activeId) ?? portraits[0] ?? featured[0];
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

  useEffect(() => {
    if (lanyardReady || supportsWebgl === false) return;
    const node = lanyardRef.current;
    if (!node) return;
    const activate = () => {
      const supported = supportsWebgl ?? detectWebgl2();
      if (supportsWebgl === null) setSupportsWebgl(supported);
      if (supported) setLanyardReady(true);
    };
    if (typeof IntersectionObserver === "undefined") {
      activate();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          activate();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lanyardReady, supportsWebgl, loading]);

  return (
    <section id="featured" className="relative scroll-mt-20 py-12 md:py-16 lg:py-20">
      <ZellijRosette className="landing-zellige text-terracotta" tile={116} opacity={0.11} />
      <div className="container-page relative max-w-[1200px]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="editorial-kicker">{t.featured.eyebrow}</p>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.4vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] rtl:tracking-normal">
              {t.featured.title}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-muted-foreground md:text-end">
            {t.featured.description}
          </p>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="h-[clamp(420px,60vh,600px)] animate-pulse rounded-[2rem] border border-border bg-muted/50" />
          ) : featured.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.errors.catalog}</p>
          ) : supportsWebgl !== false && portraits.length > 0 && activeCity && activePortrait ? (
            <div className="featured-frame">
              <div className="featured-frame__inner grid bg-card md:grid-cols-[44%_56%]">
                <article ref={lanyardRef} className="featured-lanyard relative min-w-0">
                  <div className="featured-lanyard__stage">
                    {lanyardReady ? (
                      <Suspense
                        fallback={
                          <div className="h-full w-full animate-pulse rounded-[2rem] bg-muted/30" />
                        }
                      >
                        <Lanyard
                          frontImage={
                            activePortrait.webpCard ?? activePortrait.webp ?? activePortrait.png
                          }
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
                    ) : (
                      <div
                        className="h-full w-full rounded-[2rem] bg-muted/20"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </article>

                <div
                  className="min-w-0 self-center p-5 sm:p-8 lg:px-14 lg:py-10"
                  aria-live="polite"
                >
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta rtl:tracking-normal">
                    {activePersona}
                  </p>
                  <h3 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-none tracking-[-0.03em]">
                    {activeName}
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground lg:text-base">
                    {activeTagline}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground">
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

                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-xs leading-5 text-muted-foreground">
                      {t.featured.carouselHint}
                    </p>
                    <div
                      className="mt-3 grid max-w-[360px] grid-cols-5 gap-2 sm:gap-3"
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
                            className={`group relative aspect-[4/5] min-w-0 overflow-hidden rounded-lg border bg-cream-deep transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                              isActive
                                ? "border-terracotta ring-2 ring-terracotta ring-offset-2 ring-offset-card"
                                : "border-border/80 hover:border-terracotta/40"
                            }`}
                          >
                            <picture className="contents">
                              <source
                                srcSet={characterSrcSet(asset, [160, 320])}
                                sizes="(min-width: 640px) 66px, 17vw"
                                type="image/webp"
                              />
                              <img
                                src={asset.png}
                                alt={format(t.featured.imageAlt, {
                                  name: city.persona.name[language],
                                  city: name,
                                })}
                                width={160}
                                height={240}
                                className="absolute inset-x-0 top-1 h-[140%] w-full object-cover object-top transition duration-300 group-hover:-translate-y-0.5"
                                loading="lazy"
                                decoding="async"
                                draggable={false}
                              />
                            </picture>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelect(activeCity.id)}
                    className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition hover:bg-primary hover:text-primary-foreground md:w-auto"
                  >
                    {format(t.featured.cta, { name: activePersona })}
                    <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                  </button>
                </div>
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
      </div>
    </section>
  );
}
