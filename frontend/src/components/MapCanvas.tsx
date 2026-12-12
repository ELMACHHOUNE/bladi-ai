import { Compass, Headset, MapPin } from "lucide-react";
import { useId, useMemo, useState } from "react";

import mapSvgUrl from "@/assets/map-maroc.svg";
import mapSvgRaw from "@/assets/map-maroc.svg?raw";
import { getPortraitAsset } from "@/data/characters";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  MAP_VIEWBOX,
  PORTRAIT_MOBILE_FEET,
  buildCityPresentation,
  visualPoint,
} from "@/data/cities";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn, format } from "@/lib/utils";
import type { CityEntry, CityPresentation, MapPoint } from "@/types";

import { CalibrationPanel } from "./CalibrationPanel";

const pathMatches = [...mapSvgRaw.matchAll(/<path[^>]*\bd="([^"]+)"/g)];
const LAND_PATH = pathMatches[0]?.[1] ?? "";
const STAR_PATH = pathMatches[1]?.[1] ?? "";

function PortraitMarker({
  city,
  point,
  onSelect,
}: {
  city: CityEntry;
  point: MapPoint | null;
  onSelect: (cityId: string) => void;
}) {
  const { language, t } = useLanguage();
  const asset = getPortraitAsset(city.id);
  const name = city.names[language];
  const persona = city.persona.name[language];

  if (!asset?.hasArtwork || !point) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => onSelect(city.id)}
          aria-label={format(t.chat.openAria, { city: name })}
          className="group absolute z-30 -translate-x-1/2 -translate-y-full rounded-[2rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          style={{ left: `${point.x}%`, top: `${point.y}%` }}
        >
          <span className="block origin-bottom motion-safe:animate-float">
            <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-[1.4deg] group-hover:scale-[1.025]">
              <picture>
                <source srcSet={asset.svg} type="image/svg+xml" />
                <img
                  src={asset.png}
                  alt={format(t.featured.imageAlt, { name: persona, city: name })}
                  draggable={false}
                  className="h-[clamp(48px,13.2cqw,108px)] w-auto max-w-none select-none object-contain drop-shadow-[0_12px_14px_rgba(27,27,47,0.18)]"
                  loading="eager"
                  decoding="async"
                />
              </picture>
            </span>
          </span>
          <span
            className="absolute bottom-0 left-1/2 z-10 grid size-4 -translate-x-1/2 translate-y-1/2 place-items-center rounded-full border-2 border-background shadow-sm"
            style={{ backgroundColor: city.accent }}
            aria-hidden="true"
          >
            <span className="size-1 rounded-full bg-white/80" />
          </span>
          <span className="map-marker-label pointer-events-none absolute left-1/2 top-[calc(100%+0.3rem)] -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-1 font-sans text-[0.6rem] font-semibold leading-none tracking-[0.03em]">
            {name}
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-center">
        <span className="block font-display text-sm font-semibold">{name}</span>
        <span className="mt-0.5 block text-muted-foreground">
          {persona} · {city.tagline[language]}
        </span>
      </TooltipContent>
    </Tooltip>
  );
}

function DotMarker({
  city,
  presentation,
  onSelect,
}: {
  city: CityEntry;
  presentation: CityPresentation;
  onSelect: (cityId: string) => void;
}) {
  const { language, t } = useLanguage();
  const name = city.names[language];

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => onSelect(city.id)}
          aria-label={format(t.chat.openAria, { city: name })}
          className="group absolute z-20 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          style={{ left: `${presentation.mapX}%`, top: `${presentation.mapY}%` }}
        >
          <span
            className="relative grid size-3 place-items-center rounded-full border border-background/90 shadow-[0_2px_7px_rgba(27,27,47,0.25)] transition-transform duration-200 group-hover:scale-125"
            style={{ backgroundColor: city.accent }}
          >
            <span
              className="absolute inset-0 rounded-full motion-safe:animate-marker-pulse"
              style={{ color: city.accent }}
              aria-hidden="true"
            />
          </span>
          <span className="sr-only">{name}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-center">
        <span className="block font-display text-sm font-semibold">{name}</span>
        <span className="mt-0.5 block text-muted-foreground">{city.tagline[language]}</span>
      </TooltipContent>
    </Tooltip>
  );
}

interface MapCanvasProps {
  cities: CityEntry[];
  onSelect: (cityId: string) => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  experienceCityId?: string | null;
  onOpenExperience?: (cityId: string) => void;
  className?: string;
}

export function MapCanvas({
  cities,
  onSelect,
  loading = false,
  error = null,
  onRetry,
  experienceCityId = null,
  onOpenExperience,
  className,
}: MapCanvasProps) {
  const { t } = useLanguage();
  const isDesktop = useIsDesktop();
  const patternId = `map-zellij-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [override, setOverride] = useState<Record<string, { x: number; y: number }>>({});
  const portraitCities = useMemo(() => cities.filter((city) => city.portrait), [cities]);
  const dotCities = useMemo(() => cities.filter((city) => !city.portrait), [cities]);
  const presentations = useMemo(() => {
    const built = Object.fromEntries(cities.map((city) => [city.id, buildCityPresentation(city)]));
    for (const [id, point] of Object.entries(override)) {
      if (built[id]) {
        built[id] = { ...built[id], mapX: point.x, mapY: point.y };
      }
    }
    return built;
  }, [cities, override]);

  const showFallback = !LAND_PATH || !STAR_PATH;
  const portraitPoint = (cityId: string, presentation: CityPresentation | undefined) => {
    const base = visualPoint(presentation);
    if (!base || isDesktop) return base;
    return PORTRAIT_MOBILE_FEET[cityId] ?? base;
  };
  const isDev = import.meta.env.DEV;
  const calibration =
    isDev &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("calibrate") === "1";

  return (
    <div
      className={cn("relative isolate w-full [container-type:inline-size]", className)}
      role="group"
      aria-label={t.map.aria}
    >
      <div className="relative aspect-square w-full">
        <div className="pointer-events-none absolute -inset-[8%] rounded-full bg-[radial-gradient(circle_at_50%_45%,color-mix(in_srgb,var(--terracotta)_10%,transparent),transparent_62%)]" />
        <svg
          viewBox={`0 0 ${MAP_VIEWBOX} ${MAP_VIEWBOX}`}
          className="relative z-10 size-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <pattern id={patternId} width="28" height="28" patternUnits="userSpaceOnUse">
              <g fill="none" stroke="var(--map-line)" strokeWidth="0.55">
                <rect x="5" y="5" width="18" height="18" />
                <rect x="5" y="5" width="18" height="18" transform="rotate(45 14 14)" />
                <circle cx="14" cy="14" r="3.2" />
              </g>
            </pattern>
          </defs>
          {showFallback ? (
            <image href={mapSvgUrl} x="0" y="0" width="600" height="600" />
          ) : (
            <g style={{ filter: "drop-shadow(0 16px 22px rgba(27,27,47,0.13))" }}>
              <path d={LAND_PATH} className="map-land-shape" />
              <path d={LAND_PATH} fill={`url(#${patternId})`} opacity="0.42" />
              <path
                d={STAR_PATH}
                className="map-star-shape"
                stroke="var(--map-line)"
                strokeWidth="0.8"
              />
            </g>
          )}
        </svg>

        <svg
          viewBox={`0 0 ${MAP_VIEWBOX} ${MAP_VIEWBOX}`}
          className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible"
          aria-hidden="true"
        >
          {portraitCities.map((city) => {
            const presentation = presentations[city.id];
            const point = portraitPoint(city.id, presentation);
            if (!presentation?.visual || !point) return null;
            return (
              <g key={city.id}>
                <line
                  x1={presentation.mapX * 6}
                  y1={presentation.mapY * 6}
                  x2={point.x * 6}
                  y2={point.y * 6}
                  stroke={city.accent}
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                <circle
                  cx={presentation.mapX * 6}
                  cy={presentation.mapY * 6}
                  r="4"
                  fill={city.accent}
                  stroke="var(--background)"
                  strokeWidth="1.5"
                />
                <circle
                  cx={presentation.mapX * 6}
                  cy={presentation.mapY * 6}
                  r="8.5"
                  fill="none"
                  stroke={city.accent}
                  strokeWidth="1"
                  opacity="0.28"
                />
              </g>
            );
          })}
        </svg>

        {loading ? (
          <div className="absolute inset-0 z-40 grid place-items-center">
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-background/85 px-5 py-4 shadow-sm backdrop-blur-sm">
              <span className="size-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
              <span className="font-sans text-xs font-semibold text-muted-foreground">
                {t.common.loading}
              </span>
            </div>
          </div>
        ) : null}

        {!loading && error ? (
          <div className="absolute inset-x-4 bottom-16 z-40 mx-auto max-w-sm rounded-2xl border border-border bg-card p-4 text-center shadow-[0_20px_50px_-30px_rgba(27,27,47,0.5)]">
            <p className="font-sans text-xs leading-relaxed text-muted-foreground">{error}</p>
            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="mt-2 font-sans text-xs font-bold text-primary underline underline-offset-4"
              >
                {t.common.retry}
              </button>
            ) : null}
          </div>
        ) : null}

        <TooltipProvider delayDuration={180}>
          {dotCities.map((city) => {
            const presentation = presentations[city.id];
            if (!presentation) return null;
            return (
              <DotMarker
                key={city.id}
                city={city}
                presentation={presentation}
                onSelect={onSelect}
              />
            );
          })}
          {portraitCities.map((city) => {
            const presentation = presentations[city.id];
            if (!presentation) return null;
            return (
              <PortraitMarker
                key={city.id}
                city={city}
                point={portraitPoint(city.id, presentation)}
                onSelect={onSelect}
              />
            );
          })}
        </TooltipProvider>

        <div className="absolute bottom-1 left-1 z-20 flex items-center gap-2 rounded-full border border-border bg-background/90 px-2.5 py-1.5 shadow-sm backdrop-blur-sm sm:bottom-3 sm:left-3">
          <span className="flex items-center gap-1.5 font-sans text-[0.58rem] font-semibold text-muted-foreground">
            <span className="grid size-4 place-items-center rounded-full bg-terracotta/12 text-terracotta">
              <MapPin className="size-2.5" />
            </span>
            {t.map.portraitLegend}
          </span>
          <span className="h-3 w-px bg-border" />
          <span className="flex items-center gap-1.5 font-sans text-[0.58rem] font-semibold text-muted-foreground">
            <span className="size-1.5 rounded-full bg-zellij" />
            {t.map.dotLegend}
          </span>
        </div>

        <div
          className="absolute right-1 top-1 z-20 grid size-8 place-items-center rounded-full border border-border bg-background/80 text-terracotta/70 sm:right-3 sm:top-3"
          aria-hidden="true"
          title="North"
        >
          <Compass className="size-3.5" />
        </div>

        {experienceCityId && onOpenExperience && !loading ? (
          <button
            type="button"
            onClick={() => onOpenExperience(experienceCityId)}
            className="group absolute bottom-1 right-1 z-20 inline-flex items-center gap-2 rounded-full border border-terracotta/35 bg-ink-solid/90 px-3 py-1.5 text-cream shadow-sm backdrop-blur-sm transition hover:border-terracotta hover:bg-ink-solid sm:bottom-3 sm:right-3"
          >
            <Headset className="size-3.5 text-saffron transition group-hover:-translate-y-0.5" />
            <span className="font-sans text-[0.58rem] font-bold uppercase tracking-[0.12em]">
              {t.experience.badge}
            </span>
          </button>
        ) : null}

        {calibration ? (
          <CalibrationPanel
            cities={cities}
            presentations={presentations}
            onChange={(id, point) => setOverride((current) => ({ ...current, [id]: point }))}
            onReset={() => setOverride({})}
          />
        ) : null}
      </div>
    </div>
  );
}
