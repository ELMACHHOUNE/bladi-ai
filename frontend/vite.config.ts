import path from "node:path";
import catalog from "../backend/app/data/cities.json" with { type: "json" };

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  define: {
    __PREVIEW__: process.env.VERCEL_ENV === "preview",
    __GUIDES__: JSON.stringify(
      catalog.cities.map(({ id, names, tagline }) => ({ id, names, tagline })),
    ),
  },
  appType: process.argv.includes("preview") ? "mpa" : "spa",
  build: { copyPublicDir: !process.argv.includes("--ssr") },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    headers: { "X-Robots-Tag": "noindex" },
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    css: false,
    exclude: ["e2e/**", "node_modules/**", "dist/**"],
    restoreMocks: true,
  },
});
