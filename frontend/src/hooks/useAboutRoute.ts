import { useCallback, useEffect, useState } from "react";

const ABOUT_PATH = /^\/about\/?$/i;

export function isAboutPath(pathname: string): boolean {
  return ABOUT_PATH.test(pathname);
}

function readAbout(): boolean {
  if (typeof window === "undefined") return false;
  return isAboutPath(window.location.pathname);
}

/**
 * Minimal path-based route for the About page.
 *
 * HALQA avoids a full router; like `/experience/:cityId`, `/about` stays
 * shareable, works with the back button and survives a reload.
 */
export function useAboutRoute() {
  const [about, setAbout] = useState<boolean>(readAbout);

  useEffect(() => {
    function onPopState() {
      setAbout(readAbout());
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const open = useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname !== "/about") {
      window.history.pushState({ halqaAbout: true }, "", "/about");
    }
    setAbout(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const close = useCallback(() => {
    if (typeof window === "undefined") {
      setAbout(false);
      return;
    }
    const openedFromSite =
      typeof window.history.state === "object" &&
      window.history.state !== null &&
      "halqaAbout" in window.history.state;

    if (openedFromSite) {
      window.history.back();
      return;
    }

    window.history.replaceState({}, "", "/");
    setAbout(false);
  }, []);

  return { about, open, close };
}
