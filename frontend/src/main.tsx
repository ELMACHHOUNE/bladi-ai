import { Analytics } from "@vercel/analytics/react";
import { StrictMode, useEffect, useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { PublicShell } from "./seo/Guide";
import { page, route } from "./seo/pages";

import App from "./App";
import { LanguageProvider } from "./i18n/LanguageProvider";
import { ThemeProvider } from "./i18n/ThemeProvider";
import "./index.css";

const container = document.getElementById("root");
if (!container) throw new Error("Root element not found");

const interactive = (
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <App />
        {!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) && <Analytics />}
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>
);

// Hydrate only the deterministic public tree. Mount the browser-only features
// after hydration so device preferences and API state cannot change its markup.
export function Bootstrap() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { language, slug } = route(location.pathname);
  return ready ? interactive : <PublicShell p={page(language, slug)} />;
}
if (container.hasChildNodes()) hydrateRoot(container, <Bootstrap />);
else createRoot(container).render(interactive);
