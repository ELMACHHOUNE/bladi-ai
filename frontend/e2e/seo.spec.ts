import { expect, test } from "@playwright/test";

test("destination metadata follows language and browser history", async ({ page }) => {
  await page.goto("/fr/el-jadida");
  const canonical = page.locator("link[rel=canonical]");
  await expect(canonical).toHaveAttribute("href", "https://iabladi.ma/fr/el-jadida");
  await page.getByRole("banner").getByRole("button", { name: "العربية" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(canonical).toHaveAttribute("href", "https://iabladi.ma/ar/el-jadida");
  await expect(page.locator("h1")).toContainText("الجديدة");
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await page.goForward();
  await page.reload();
  await expect(page.locator("link[hreflang]")).toHaveCount(4);
  await page.getByRole("banner").getByRole("button", { name: "الدارجة" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ary");
  await expect(page.locator("link[hreflang]")).toHaveCount(0);
  await expect(canonical).toHaveAttribute("href", "https://iabladi.ma/ary/el-jadida");
});
