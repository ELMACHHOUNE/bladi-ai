import { RotateCw, Search, X } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";

import type { DestinationTileData } from "@/components/DestinationsGrid";
import { ZellijRosette } from "@/components/ZellijPattern";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cityMatches } from "@/lib/search";
import { format } from "@/lib/utils";
import type { CityEntry } from "@/types";

const DestinationsGrid = lazy(() => import("@/components/DestinationsGrid"));

interface AllDestinationsProps {
  cities: CityEntry[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelect: (cityId: string) => void;
}

function TilePlaceholders({ tiles }: { tiles: DestinationTileData[] }) {
  return (
    <div role="list" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {tiles.map((item) => (
        <div
          key={item.id}
          data-id={item.id}
          data-item-id={item.id}
          role="listitem"
          aria-label={item.title}
          className="aspect-[4/5] rounded-[18px] border border-border/60 bg-muted/70"
          style={{ "--tile-accent": item.accent } as CSSProperties}
        />
      ))}
    </div>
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
  const [showGrid, setShowGrid] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () => cities.filter((city) => cityMatches(city, query)),
    [cities, query],
  );

  const tiles = useMemo<DestinationTileData[]>(
    () =>
      filtered.map((city) => {
        const name = city.names[language];
        return {
          id: city.id,
          title: format(t.destinations.open, { city: name }),
          width: 400,
          height: isDesktop ? 500 : 560,
          name,
          accent: city.accent,
        };
      }),
    [filtered, language, t.destinations.open, isDesktop],
  );

  useEffect(() => {
    if (showGrid) return;
    const node = gridRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setShowGrid(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShowGrid(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [showGrid, loading]);

  return (
    <section id="cities" className="relative scroll-mt-20 border-y border-border/60 bg-muted/60 py-12 md:py-16 lg:py-20">
      <ZellijRosette className="landing-zellige text-zellij" tile={112} opacity={0.1} />
      <div className="container-page relative max-w-[1200px]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="editorial-kicker">{t.destinations.eyebrow}</p>
            <h2 className="mt-3 max-w-2xl font-display text-[clamp(2rem,4.4vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] rtl:tracking-normal">
              {t.destinations.title}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-muted-foreground md:text-end">
            {t.destinations.description}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="relative min-w-0 flex-1 basis-48 sm:max-w-sm">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              aria-label={t.destinations.filter}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={isDesktop ? t.search.placeholder : t.destinations.filter}
              className="h-12 w-full rounded-full border border-border bg-card ps-10 pe-10 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm [&::-webkit-search-cancel-button]:hidden"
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
          </div>
          <span className="text-xs font-semibold text-muted-foreground" aria-live="polite">
            {format(t.destinations.count, { count: filtered.length })}
          </span>
          <p className="flex basis-full items-center gap-2 text-xs leading-5 text-muted-foreground lg:ms-auto lg:basis-auto">
            <RotateCw size={15} className="shrink-0 text-terracotta" />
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

        <div ref={gridRef} className="mt-8">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-[1.15rem] border border-border bg-muted/50"
                  style={{ height: index % 4 === 0 ? 220 : index % 3 === 0 ? 150 : 180 }}
                />
              ))}
            </div>
          ) : filtered.length > 0 ? (
            showGrid ? (
              <Suspense fallback={<TilePlaceholders tiles={tiles} />}>
                <DestinationsGrid
                  tiles={tiles}
                  isDesktop={isDesktop}
                  ariaLabel={t.destinations.title}
                  onSelect={onSelect}
                />
              </Suspense>
            ) : (
              <TilePlaceholders tiles={tiles} />
            )
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center">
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
      </div>
    </section>
  );
}
