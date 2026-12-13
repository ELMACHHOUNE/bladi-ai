import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";

import Masonry, { type MasonryItem } from "@/components/Masonry";
import { ZellijStar } from "@/components/ZellijPattern";
import { getPortraitAsset } from "@/data/characters";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cityMatches } from "@/lib/search";
import { format } from "@/lib/utils";
import type { CityEntry } from "@/types";

interface AllDestinationsProps {
  cities: CityEntry[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelect: (cityId: string) => void;
}

interface CityTile extends MasonryItem {
  id: string;
  name: string;
  persona: string;
  region: string;
  accent: string;
  portrait: string | null;
}

function DestinationTile({ item }: { item: CityTile }) {
  return (
    <span
      className={`destination-tile${item.portrait ? " has-portrait" : ""}`}
      style={{ "--tile-accent": item.accent } as CSSProperties}
    >
      <span className="destination-tile__top">
        <span className="destination-tile__region">{item.region}</span>
        <ZellijStar className="destination-tile__star" />
      </span>
      <span className="destination-tile__body">
        <span className="destination-tile__name">{item.name}</span>
        <span className="destination-tile__persona">{item.persona}</span>
      </span>
      {item.portrait ? (
        <img
          className="destination-tile__portrait"
          src={item.portrait}
          alt=""
          loading="lazy"
          draggable={false}
        />
      ) : (
        <span className="destination-tile__dot" aria-hidden="true" />
      )}
    </span>
  );
}

export function AllDestinations({
  cities,
  loading,
  error,
  onRetry,
  onSelect,
}: AllDestinationsProps) {
  const { language, t } = useLanguage();
  const isDesktop = useIsDesktop();
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => cities.filter((city) => cityMatches(city, query)),
    [cities, query],
  );

  const tiles = useMemo<CityTile[]>(
    () =>
      filtered.map((city, index) => {
        const asset = getPortraitAsset(city.id);
        const name = city.names[language];
        const width = 400;
        const ratio = asset ? 1.18 : [0.78, 0.92, 0.84, 1.04][index % 4];
        return {
          id: city.id,
          title: format(t.destinations.open, { city: name }),
          width,
          height: Math.round(width * ratio),
          name,
          persona: city.persona.name[language],
          region: city.region,
          accent: city.accent,
          portrait: asset?.png ?? null,
        };
      }),
    [filtered, language, t.destinations.open],
  );

  return (
    <section id="cities" className="section-pad scroll-mt-24 border-t border-border/60 bg-card/35">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="editorial-kicker">{t.destinations.eyebrow}</p>
            <h2 className="mt-3 max-w-3xl font-display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[0.98] tracking-[-0.035em] rtl:tracking-normal">
              {t.destinations.title}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              {t.destinations.description}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-sans text-xs font-semibold text-muted-foreground" aria-live="polite">
              {format(t.destinations.count, { count: filtered.length })}
            </span>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full max-w-md">
            <span className="sr-only">{t.destinations.filter}</span>
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.search.placeholder}
              className="h-11 w-full rounded-full border border-border bg-card ps-9 pe-9 font-sans text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute end-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground"
                aria-label={t.common.clear}
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </label>
          <p className="max-w-sm font-sans text-[0.62rem] leading-5 text-muted-foreground">
            {isDesktop ? t.destinations.wallHint : t.destinations.wallHintTouch}
          </p>
        </div>

        {error ? (
          <div className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/[0.04] p-5">
            <p className="text-sm text-destructive">{t.errors.catalog}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 font-sans text-xs font-bold uppercase tracking-[0.12em] text-destructive underline underline-offset-4"
            >
              {t.common.retry}
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-[1.15rem] border border-border bg-muted/50"
                style={{ height: index % 4 === 0 ? 220 : index % 3 === 0 ? 150 : 180 }}
              />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <Masonry
            items={tiles}
            columns="auto"
            columnWidth={isDesktop ? 220 : 156}
            gap={isDesktop ? 16 : 12}
            radius={18}
            animateFrom="bottom"
            stagger={0.04}
            duration={0.55}
            bounce={0.18}
            blurToFocus
            revealOnScroll={false}
            hoverEffect="lift"
            focusOnHover={false}
            captions="none"
            parallax={0}
            lightbox={false}
            draggable={false}
            renderItem={(item) => <DestinationTile item={item} />}
            onItemClick={(item) => onSelect(item.id)}
            ariaLabel={t.destinations.title}
            className="mt-8"
          />
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center">
            <p className="text-sm text-muted-foreground">{t.destinations.noResults}</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-3 font-sans text-xs font-bold uppercase tracking-[0.12em] text-terracotta underline underline-offset-4"
            >
              {t.destinations.all}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
