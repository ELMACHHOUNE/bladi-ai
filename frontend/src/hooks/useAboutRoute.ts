import { useCallback, useEffect, useState } from "react";

import { notifyLocationChange } from "@/lib/navigation";
import { href, route } from "@/seo/pages";
const ABOUT_PATH = /^\/(?:(?:fr|ar|ary)\/)?about\/?$/i;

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
 * BLADI avoids a full router; like `/experience/:cityId`, `/about` stays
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
    if (!readAbout()) {
      window.history.pushState(
        { bladiAbout: true },
        "",
        href(route(location.pathname).language, "about"),
      );
      notifyLocationChange();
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
      "bladiAbout" in window.history.state;

    if (openedFromSite) {
      window.history.back();
      return;
    }

    window.history.replaceState({}, "", href(route(location.pathname).language));
    notifyLocationChange();
    setAbout(false);
  }, []);

  return { about, open, close };
}
