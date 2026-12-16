import { useCallback, useEffect, useState } from "react";

const EXPERIENCE_PATH = /^\/experience\/([a-z0-9_-]+)\/?$/i;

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
 * HALQA deliberately avoids a full router. The site keeps its single-page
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
    const path = `/experience/${nextCityId}`;
    if (window.location.pathname !== path) {
      const alreadyInExperience =
        parseExperiencePath(window.location.pathname) !== null &&
        typeof window.history.state === "object" &&
        window.history.state !== null &&
        "halqaExperience" in window.history.state;
      if (alreadyInExperience) {
        window.history.replaceState({ halqaExperience: nextCityId }, "", path);
      } else {
        window.history.pushState({ halqaExperience: nextCityId }, "", path);
      }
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
      "halqaExperience" in window.history.state;

    if (openedFromSite) {
      window.history.back();
      return;
    }

    window.history.replaceState({}, "", "/");
    setCityId(null);
  }, []);

  return { cityId, open, close };
}
