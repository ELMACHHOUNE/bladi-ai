import { Analytics } from "@vercel/analytics/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { LanguageProvider } from "./i18n/LanguageProvider";
import { ThemeProvider } from "./i18n/ThemeProvider";
import "./index.css";

const container = document.getElementById("root");
if (!container) throw new Error("Root element not found");

createRoot(container).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <App />
        <Analytics />
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>,
);
