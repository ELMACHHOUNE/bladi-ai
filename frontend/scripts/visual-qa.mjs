import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const base = process.env.BLADI_URL ?? "http://127.0.0.1:5173";
const outDir = path.resolve("screenshots");
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.BLADI_CHROME || undefined,
});
const errors = [];

async function newPage(viewport, init) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    locale: "en-US",
  });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`[console] ${message.text()}`);
  });
  page.on("pageerror", (error) => errors.push(`[pageerror] ${error.message}`));
  return { context, page };
}

async function settle(page) {
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.locator('svg[viewBox="0 0 600 600"]').first().waitFor();
  await page.waitForTimeout(1400);
}

for (const [name, viewport] of [
  ["360x800", { width: 360, height: 800 }],
  ["390x844", { width: 390, height: 844 }],
  ["768x1024", { width: 768, height: 1024 }],
  ["1024x768", { width: 1024, height: 768 }],
  ["1440x900", { width: 1440, height: 900 }],
]) {
  const { context, page } = await newPage(viewport);
  await settle(page);
  await page.screenshot({ path: path.join(outDir, `home-${name}.png`) });
  await page.screenshot({ path: path.join(outDir, `home-${name}-full.png`), fullPage: true });
  await context.close();
}

{
  const { context, page } = await newPage({ width: 1440, height: 900 });
  await settle(page);
  await page.getByRole("button", { name: "Start with IA BLADI" }).click();
  await page.locator('[role="dialog"]').waitFor();
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, "chat-1440-idle.png") });
  const suggestion = page.locator('[role="dialog"] button').filter({ hasText: "?" }).first();
  if (await suggestion.count()) {
    await suggestion.click();
    await page.waitForTimeout(2200);
  }
  await page.screenshot({ path: path.join(outDir, "chat-1440-answer.png") });
  await context.close();
}

{
  const { context, page } = await newPage({ width: 390, height: 844 });
  await settle(page);
  await page.getByRole("button", { name: "Start with IA BLADI" }).click();
  await page.locator('[role="dialog"]').waitFor();
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, "chat-390-idle.png") });
  await context.close();
}

{
  const { context, page } = await newPage({ width: 1440, height: 900 }, () => {
    localStorage.setItem("bladi.language", "ar");
  });
  await settle(page);
  await page.screenshot({ path: path.join(outDir, "home-1440-ar.png") });
  await context.close();
}

{
  const { context, page } = await newPage({ width: 1440, height: 900 }, () => {
    localStorage.setItem("bladi.theme", "dark");
  });
  await settle(page);
  await page.screenshot({ path: path.join(outDir, "home-1440-dark.png") });
  await context.close();
}

await browser.close();

if (errors.length) {
  console.log("PAGE ERRORS:");
  for (const error of errors) console.log(error);
  process.exitCode = 1;
} else {
  console.log("No console or page errors.");
}
