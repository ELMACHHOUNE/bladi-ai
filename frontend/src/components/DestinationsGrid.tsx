import { ArrowUpRight, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import FlipCard from "@/components/FlipCard";
import Masonry, { type MasonryItem } from "@/components/Masonry";
import { ZellijStar } from "@/components/ZellijPattern";
import { characterSrcSet, getPortraitAsset } from "@/data/characters";
import { cityPhotoSrcSet, getCityPhoto } from "@/data/cityPhotos";
import { useLanguage } from "@/i18n/LanguageProvider";
import { format } from "@/lib/utils";

export interface DestinationTileData extends MasonryItem {
  id: string;
  name: string;
  accent: string;
}

interface DestinationsGridProps {
  tiles: DestinationTileData[];
  isDesktop: boolean;
  ariaLabel: string;
  onSelect: (cityId: string) => void;
}

function DestinationFace({ item, photo = false }: { item: DestinationTileData; photo?: boolean }) {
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

function DestinationTile({ item, onSelect }: { item: DestinationTileData; onSelect: DestinationsGridProps["onSelect"] }) {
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

export default function DestinationsGrid({ tiles, isDesktop, ariaLabel, onSelect }: DestinationsGridProps) {
  return (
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
      ariaLabel={ariaLabel}
    />
  );
}
