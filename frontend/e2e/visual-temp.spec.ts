import { test } from "@playwright/test";

test("capture experience", async ({ page }) => {
  page.on("console", (message) => {
    if (message.text().includes("[guide-debug]")) console.log(message.text());
  });
  await page.goto("/experience/rabat");
  await page.waitForTimeout(9000);
  await page.screenshot({
    path: "C:/Users/LenOvo/AppData/Local/Temp/opencode/experience-desktop.png",
  });
});
