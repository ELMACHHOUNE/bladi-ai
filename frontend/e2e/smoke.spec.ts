import { expect, test } from "@playwright/test";

test.describe("landing", () => {
  test("renders the map, featured guides and all 25 destinations", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Every city");
    await expect(page.getByRole("group", { name: /Morocco map/i })).toBeVisible();
    await expect(page.getByText("25 destinations", { exact: true })).toBeVisible();

    await expect(
      page.locator("#featured [aria-roledescription='carousel'], #featured article").first(),
    ).toBeVisible();
    await expect(page.locator("#cities [data-item-id]").first()).toBeVisible();
    await expect
      .poll(async () =>
        page
          .locator("#cities [data-item-id]")
          .evaluateAll(
            (els) =>
              new Set(els.map((el) => el.getAttribute("data-item-id"))).size,
          ),
      )
      .toBe(25);
  });

  test("switches language and keeps it after reload", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("banner").getByRole("button", { name: "Français", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Chaque ville");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Chaque ville");
  });

  test("switches theme and keeps it after reload", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("banner")
      .getByRole("button", { name: "Switch to dark mode" })
      .click();

    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("opens RTL Arabic layout", async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("bladi.language", "ar");
    });
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("مدينة");
  });

  test("finds a city with the command palette", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+K");

    const input = page.getByRole("combobox", { name: "Find a city" });
    await expect(input).toBeVisible();
    await input.fill("Marrakech");
    await page.getByRole("option", { name: /Marrakech/ }).first().click();

    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("button", { name: "Close conversation" })).toBeVisible();
    await expect(dialog.getByText("Youssef").first()).toBeVisible();
    await expect(dialog.getByText(/Salam/i).first()).toBeVisible();

    await dialog.getByRole("button", { name: "Close conversation" }).click();
    await expect(dialog).toBeHidden();
  });
});

test.describe("chat", () => {
  test("streams a preview answer and preserves the conversation", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Start with IA BLADI", exact: true }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("IA BLADI").first()).toBeVisible();

    const suggestion = dialog.getByRole("button", { name: /\?$/ }).first();
    const question = (await suggestion.innerText()).trim();
    await suggestion.click();

    await expect(dialog.getByText(question, { exact: true }).first()).toBeVisible();
    await expect(dialog.getByText(/locally generated preview answer/i)).toBeVisible({
      timeout: 20_000,
    });

    const stored = await page.evaluate(() =>
      Object.keys(window.localStorage).some((key) => key.startsWith("bladi.history.v1.")),
    );
    expect(stored).toBe(true);
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("has no horizontal overflow and opens the chat sheet", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForTimeout(600);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    await page.getByRole("button", { name: "Start with IA BLADI", exact: true }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close conversation" })).toBeVisible();
    await expect(dialog.getByRole("textbox")).toBeVisible();
  });
});
