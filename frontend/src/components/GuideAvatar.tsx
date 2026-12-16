import { Compass } from "lucide-react";

import { getPortraitAsset, mainGuideHead } from "@/data/characters";
import { cn } from "@/lib/utils";

import { ZellijPattern, ZellijStar } from "./ZellijPattern";

interface GuideAvatarProps {
  name: string;
  city?: string;
  cityId?: string;
  accent?: string;
  variant?: "main" | "city";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  decorative?: boolean;
}

const sizes = {
  sm: "size-9 rounded-[0.8rem] text-sm",
  md: "size-14 rounded-[1.2rem] text-xl",
  lg: "size-24 rounded-[1.8rem] text-4xl",
  xl: "size-40 rounded-[2.4rem] text-6xl",
};

export function GuideAvatar({
  name,
  city,
  cityId,
  accent = "var(--color-primary)",
  variant = "city",
  size = "md",
  className,
  decorative = false,
}: GuideAvatarProps) {
  const initial = variant === "main" ? "ح" : name.trim().charAt(0).toUpperCase();
  const cityAsset = variant === "main" || !cityId ? null : getPortraitAsset(cityId);
  const artwork =
    variant === "main"
      ? mainGuideHead.hasArtwork
        ? mainGuideHead
        : null
      : cityAsset?.hasArtwork
        ? cityAsset
        : null;
  const label =
    variant === "main"
      ? "Halqa, your host"
      : `${name}${city ? `, fictional guide to ${city}` : ", fictional guide"}`;

  return (
    <div
      className={cn(
        "relative isolate grid shrink-0 place-items-center overflow-hidden border border-border bg-cream-deep text-foreground",
        sizes[size],
        className,
      )}
      style={{ "--guide-accent": accent } as React.CSSProperties}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? "true" : undefined}
    >
      <ZellijPattern className="text-foreground" opacity={0.16} tile={42} />
      {artwork ? (
        <picture className="absolute inset-0 block size-full">
          {artwork.webpSmall ? (
            <source srcSet={artwork.webpSmall} type="image/webp" />
          ) : null}
          <img
            src={artwork.png}
            alt=""
            aria-hidden="true"
            draggable={false}
            width={480}
            height={720}
            decoding="async"
            className={cn(
              "size-full select-none object-cover",
              variant === "main" ? "object-center" : "origin-top scale-[1.75] object-top",
            )}
          />
        </picture>
      ) : (
        <>
          <span
            className="absolute inset-x-[12%] bottom-0 top-[15%] rounded-t-full border border-[var(--guide-accent)]/25 bg-[var(--guide-accent)]/[0.06]"
            aria-hidden="true"
          />
          <span
            className={cn(
              "relative font-display font-semibold text-[var(--guide-accent)]",
              variant === "main" && "font-arabic",
            )}
          >
            {initial}
          </span>
          {variant === "main" ? (
            <Compass
              className="absolute bottom-[12%] size-[18%] text-[var(--guide-accent)]/50"
              aria-hidden="true"
            />
          ) : (
            <ZellijStar className="absolute bottom-[10%] size-[16%] text-[var(--guide-accent)]/45" />
          )}
        </>
      )}
    </div>
  );
}
