import { useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
}

function getPathname() {
  return typeof window === "undefined" ? "/" : window.location.pathname;
}

export function usePathname() {
  return useSyncExternalStore(subscribe, getPathname, () => "/");
}

export function notifyLocationChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
}

export function navigate(to: string, { replace = false }: { replace?: boolean } = {}) {
  if (typeof window === "undefined") return;
  const url = new URL(to, window.location.href);
  if (url.origin !== window.location.origin) {
    window.location.assign(url.href);
    return;
  }

  const next = url.pathname + url.search + url.hash;
  const current = window.location.pathname + window.location.search + window.location.hash;
  if (next === current) return;

  const changedPath =
    url.pathname !== window.location.pathname || url.search !== window.location.search;
  if (replace) window.history.replaceState(null, "", next);
  else window.history.pushState(null, "", next);
  notifyLocationChange();

  if (url.hash) {
    requestAnimationFrame(() => {
      const id = decodeURIComponent(url.hash.slice(1));
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  } else if (changedPath) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}
