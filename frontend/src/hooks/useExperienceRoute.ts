import { useCallback, useEffect, useState } from "react";

import { notifyLocationChange } from "@/lib/navigation";
import { href, route } from "@/seo/pages";
const EXPERIENCE_PATH = /^\/(?:(?:fr|ar|ary)\/)?experience\/([a-z0-9_-]+)\/?$/i;

export function parseExperiencePath(pathname: string): string | null {
  const match = EXPERIENCE_PATH.exec(pathname);
  return match?.[1]?.toLowerCase() ?? null;
}

function readCityId(): string | null {
  if (typeof window === "undefined") return null;
  return parseExperiencePath(window.location.pathname);
}

/**
 * Minimal path-based route for the immersive view.
 *
 * BLADI deliberately avoids a full router. The site keeps its single-page
 * state model while `/experience/:cityId` stays shareable, respects the back
 * button and survives a reload.
 */
export function useExperienceRoute() {
  const [cityId, setCityId] = useState<string | null>(readCityId);

  useEffect(() => {
    function onPopState() {
      setCityId(readCityId());
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const open = useCallback((nextCityId: string) => {
    if (typeof window === "undefined") return;
    const path = href(route(location.pathname).language, `experience/${nextCityId}`);
    if (window.location.pathname !== path) {
      const alreadyInExperience =
        parseExperiencePath(window.location.pathname) !== null &&
        typeof window.history.state === "object" &&
        window.history.state !== null &&
        "bladiExperience" in window.history.state;
      if (alreadyInExperience) {
        window.history.replaceState({ bladiExperience: nextCityId }, "", path);
      } else {
        window.history.pushState({ bladiExperience: nextCityId }, "", path);
      }
      notifyLocationChange();
    }
    setCityId(nextCityId);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const close = useCallback(() => {
    if (typeof window === "undefined") {
      setCityId(null);
      return;
    }
    const openedFromSite =
      typeof window.history.state === "object" &&
      window.history.state !== null &&
      "bladiExperience" in window.history.state;

    if (openedFromSite) {
      window.history.back();
      return;
    }

    window.history.replaceState({}, "", href(route(location.pathname).language));
    notifyLocationChange();
    setCityId(null);
  }, []);

  return { cityId, open, close };
}
