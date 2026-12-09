import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const base = process.env.HALQA_URL ?? "http://127.0.0.1:5173";
const outDir = path.resolve("screenshots");
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath:
    process.env.HALQA_CHROME ||
    "C:\\Users\\LenOvo\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});

async function newPage(viewport, init) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1.5,
    locale: "en-US",
  });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.locator('svg[viewBox="0 0 600 600"]').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1800);
  return { context, page };
}

{
  const { context, page } = await newPage({ width: 1600, height: 900 });
  await page.screenshot({ path: path.join(outDir, "deck-hero-1600.png") });

  const map = page.getByRole("group", { name: /Morocco map/i });
  await map.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await map.screenshot({ path: path.join(outDir, "deck-map-1600.png") });

  const featured = page.locator("#featured");
  if (await featured.count()) {
    await featured.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await featured.screenshot({ path: path.join(outDir, "deck-featured-1600.png") });
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page
    .getByRole("button", { name: "Open conversation with Marrakech" })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, "deck-chat-idle-1600.png") });

  const input = dialog.getByRole("textbox");
  await input.fill("In two short sentences, why should a first-time visitor explore the Marrakech medina?");
  await input.press("Enter");
  await dialog
    .getByRole("button", { name: "Copy this answer" })
    .waitFor({ timeout: 120_000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, "deck-chat-live-1600.png") });
  await dialog.screenshot({ path: path.join(outDir, "deck-chat-panel-1600.png") });
  await context.close();
}

{
  const { context, page } = await newPage({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(outDir, "deck-mobile-390.png") });
  const map = page.getByRole("group", { name: /Morocco map/i });
  await map.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await map.screenshot({ path: path.join(outDir, "deck-mobile-map-390.png") });
  await context.close();
}

{
  const { context, page } = await newPage({ width: 1600, height: 900 }, () => {
    localStorage.setItem("halqa.language", "ar");
  });
  await page.screenshot({ path: path.join(outDir, "deck-rtl-1600.png") });
  await context.close();
}

{
  const { context, page } = await newPage({ width: 1600, height: 900 }, () => {
    localStorage.setItem("halqa.theme", "dark");
  });
  await page.screenshot({ path: path.join(outDir, "deck-dark-1600.png") });
  await context.close();
}

await browser.close();
console.log("captured deck screenshots");
