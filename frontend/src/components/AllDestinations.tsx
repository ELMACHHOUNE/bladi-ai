import { ArrowUpRight, RotateCw, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";

import FlipCard from "@/components/FlipCard";
import Masonry, { type MasonryItem } from "@/components/Masonry";
import { ZellijRosette, ZellijStar } from "@/components/ZellijPattern";
import { characterSrcSet, getPortraitAsset } from "@/data/characters";
import { cityPhotoSrcSet, getCityPhoto } from "@/data/cityPhotos";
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
  accent: string;
}

function DestinationFace({ item, photo = false }: { item: CityTile; photo?: boolean }) {
  const cityPhoto = photo ? getCityPhoto(item.id) : null;
  const portrait = !photo ? getPortraitAsset(item.id) : null;
  const hasPortrait = portrait?.hasArtwork === true;
  return (
    <>
      {cityPhoto ? (
        <picture className="destination-card__picture">
          <source
            srcSet={cityPhotoSrcSet(cityPhoto)}
            sizes="(min-width: 1024px) 240px, (min-width: 768px) 30vw, (min-width: 640px) 45vw, 44vw"
            type="image/webp"
          />
          <img
            className="destination-card__image"
            src={cityPhoto.png}
            alt=""
            width={cityPhoto.width}
            height={cityPhoto.height}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </picture>
      ) : hasPortrait && portrait ? (
        <picture className="destination-card__picture">
          {portrait.webpTiny ? (
            <source
              srcSet={characterSrcSet(portrait, [160, 320, 480])}
              sizes="(min-width: 1024px) 240px, (min-width: 768px) 30vw, (min-width: 640px) 45vw, 44vw"
              type="image/webp"
            />
          ) : portrait.webpSmall ? (
            <source srcSet={portrait.webpSmall} type="image/webp" />
          ) : null}
          <img
            className="destination-card__image"
            src={portrait.png}
            alt=""
            width={480}
            height={720}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </picture>
      ) : !photo ? (
        <span className="destination-card__emblem">
          <span className="destination-card__initial">{item.name.charAt(0)}</span>
          <ZellijStar className="destination-card__star" />
        </span>
      ) : null}
      <span className="destination-card__scrim" />
      <span className="destination-card__turn"><RotateCw size={15} /></span>
      <span className="destination-card__meta">
        <span className="destination-card__name">{item.name}</span>
      </span>
    </>
  );
}

function DestinationTile({ item, onSelect }: { item: CityTile; onSelect: AllDestinationsProps["onSelect"] }) {
  const { t } = useLanguage();
  const [flipped, setFlipped] = useState(false);
  const [visited, setVisited] = useState(false);
  const [active, setActive] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const label = format(t.destinations.flip, { city: item.name });

  useEffect(() => {
    if (active) return;
    const node = rootRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [active]);

  useEffect(() => {
    if (!active || !restoreFocus.current) return;
    restoreFocus.current = false;
    rootRef.current?.querySelector<HTMLElement>(".flip-card")?.focus();
  }, [active]);

  const activate = (restore = false) => {
    if (restore) restoreFocus.current = true;
    setActive(true);
  };

  return (
    <div
      ref={rootRef}
      className="destination-card"
      style={{ "--tile-accent": item.accent } as CSSProperties}
    >
      {active ? (
        <>
          <FlipCard
            ariaLabel={label}
            front={<DestinationFace item={item} photo />}
            back={visited && <DestinationFace item={item} />}
            onFlipChange={(next) => {
              setVisited(true);
              setFlipped(next);
            }}
            shadow={false}
            hoverScale={1}
            tiltMax={5}
            radius={18}
          />
          {flipped && (
            <button type="button" className="destination-card__open" onClick={() => onSelect(item.id)}>
              {item.title} <ArrowUpRight size={15} className="shrink-0 rtl:-scale-x-100" />
            </button>
          )}
        </>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label={label}
          className="flip-card__face destination-card__preview"
          onFocus={() => activate(true)}
          onPointerEnter={() => activate()}
          onClick={() => activate()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              activate(true);
            }
          }}
        >
          <DestinationFace item={item} photo />
        </div>
      )}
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

  const filtered = useMemo(
    () => cities.filter((city) => cityMatches(city, query)),
    [cities, query],
  );

  const tiles = useMemo<CityTile[]>(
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

  return (
    <section id="cities" className="relative border-y border-border/60 bg-muted/60 py-12 md:py-16 lg:py-20">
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
            columnWidth={isDesktop ? 200 : 138}
            gap={isDesktop ? 16 : 12}
            radius={18}
            animateFrom="bottom"
            stagger={0.03}
            duration={0.45}
            bounce={0.18}
            blurToFocus={false}
            revealOnScroll
            hoverEffect="lift"
            focusOnHover={false}
            captions="none"
            parallax={0}
            lightbox={false}
            draggable={false}
            renderItem={(item) => <DestinationTile key={item.id} item={item} onSelect={onSelect} />}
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

