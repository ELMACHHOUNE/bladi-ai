import { useEffect, useState } from "react";

import { fetchCatalog } from "@/lib/api";
import type { CatalogResponse } from "@/types";

interface CatalogState {
  catalog: CatalogResponse | null;
  loading: boolean;
  error: string | null;
}

export function useCatalog() {
  const [state, setState] = useState<CatalogState>({
    catalog: null,
    loading: true,
    error: null,
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchCatalog(controller.signal)
      .then((catalog) => {
        if (controller.signal.aborted) return;
        setState({ catalog, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error && error.message
            ? error.message
            : "The city catalog could not be loaded.";
        setState((current) => ({ ...current, loading: false, error: message }));
      });

    return () => controller.abort();
  }, [reloadKey]);

  return {
    ...state,
    reload: () => {
      setState((current) => ({ ...current, loading: true, error: null }));
      setReloadKey((key) => key + 1);
    },
  };
}
