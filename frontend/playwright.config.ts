import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig, devices } from "@playwright/test";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const python =
  process.platform === "win32"
    ? path.join(".venv", "Scripts", "python.exe")
    : path.join(".venv", "bin", "python");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [["list"]],
  timeout: 120_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: "http://127.0.0.1:5175",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: process.env.BLADI_CHROME ? { executablePath: process.env.BLADI_CHROME } : {},
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: `"${python}" -m uvicorn app.main:app --host 127.0.0.1 --port 8011`,
      cwd: path.resolve(rootDir, "../backend"),
      url: "http://127.0.0.1:8011/api/health",
      reuseExistingServer: false,
      timeout: 30_000,
      env: { MOCK_LLM: "true", ALLOWED_ORIGINS: "http://127.0.0.1:5175" },
    },
    {
      command: "npm run dev -- --host 127.0.0.1 --port 5175 --bypass-lock",
      cwd: rootDir,
      url: "http://127.0.0.1:5175",
      env: { VITE_API_BASE_URL: "http://127.0.0.1:8011" },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
