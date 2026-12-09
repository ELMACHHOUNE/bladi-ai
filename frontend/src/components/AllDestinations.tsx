import { ArrowUpRight, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { getPortraitAsset } from "@/data/characters";
import { ZellijStar } from "@/components/ZellijPattern";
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

function DestinationCard({
  city,
  onSelect,
}: {
  city: CityEntry;
  onSelect: (cityId: string) => void;
}) {
  const { language, t } = useLanguage();
  const asset = getPortraitAsset(city.id);
  const name = city.names[language];
  const persona = city.persona.name[language];

  return (
    <button
      type="button"
      onClick={() => onSelect(city.id)}
      className="group flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-2.5 text-start transition duration-200 hover:-translate-y-0.5 hover:border-terracotta/30 hover:shadow-[0_18px_40px_-34px_rgba(27,27,47,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={format(t.destinations.open, { city: name })}
    >
      <span className="grid h-12 w-9 shrink-0 place-items-end overflow-hidden rounded-t-full rounded-b-lg border border-border/70 bg-cream-deep">
        {asset ? (
          <img
            src={asset.svg}
            alt=""
            className="h-[97%] w-auto max-w-none object-contain object-bottom transition duration-300 group-hover:-translate-y-0.5"
            loading="lazy"
            draggable={false}
          />
        ) : (
          <span className="mb-1 grid size-full place-items-center">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: city.accent }}
            />
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate font-display text-lg font-semibold leading-tight">
            {name}
          </span>
          {asset ? (
            <ZellijStar className="size-2.5 shrink-0 text-terracotta" />
          ) : null}
        </span>
        <span className="mt-0.5 block truncate font-sans text-[0.6rem] text-muted-foreground">
          {persona} · {city.region}
        </span>
      </span>
      <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-terracotta rtl:-scale-x-100" />
    </button>
  );
}

export function AllDestinations({
  cities,
  loading,
  error,
  onRetry,
  onSelect,
}: AllDestinationsProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => cities.filter((city) => cityMatches(city, query)),
    [cities, query],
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

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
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
          <div className="flex flex-wrap items-center gap-3 font-sans text-[0.6rem] font-medium text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ZellijStar className="size-3 text-terracotta" />
              {t.destinations.portrait}
            </span>
            <span className="h-3 w-px bg-border" />
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-zellij" />
              {t.destinations.dot}
            </span>
          </div>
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
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="h-[4.4rem] animate-pulse rounded-2xl border border-border bg-muted/60"
              />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {filtered.map((city) => (
              <DestinationCard key={city.id} city={city} onSelect={onSelect} />
            ))}
          </div>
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
