import { expect, test } from "@playwright/test";

test.describe("immersive experience", () => {
  test("opens Marrakech, answers by text and returns to the chat", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Start immersive experience" }).click();

    await expect(page).toHaveURL(/\/experience\/marrakech$/);
    await expect(
      page.getByRole("region", { name: /360° immersive experience with Youssef/i }),
    ).toBeVisible();
    await expect(page.getByText(/Welcome to Marrakech/i).first()).toBeVisible();
    await expect(
      page.getByRole("button", { name: "What should I see in the medina of Marrakech?" }),
    ).toBeVisible();

    const input = page.getByRole("textbox", { name: /Ask Youssef a question/i });
    await expect(input).toBeVisible();
    await input.fill("What should I see first in Marrakech?");
    await input.press("Enter");

    await expect(page.getByText(/^You · What should I see first in Marrakech\?$/)).toBeVisible();
    await expect(page.getByText(/locally generated preview answer/i)).toBeVisible({
      timeout: 20_000,
    });

    await page.getByRole("button", { name: "New conversation" }).click();
    await expect(page.getByText(/Marhba! Welcome to Marrakech/i).first()).toBeVisible();
    await expect(page.getByText(/locally generated preview answer/i)).toHaveCount(0);
    await expect(input).toBeEnabled();

    await page.getByRole("button", { name: "Return to chat" }).click();
    await expect(page).toHaveURL("/");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Youssef").first()).toBeVisible();
  });

  test("opens directly from a shared URL", async ({ page }) => {
    await page.goto("/experience/rabat");

    await expect(
      page.getByRole("region", { name: /360° immersive experience with Omar/i }),
    ).toBeVisible();
    await expect(page.getByText("Demonstration environment").first()).toBeVisible();
  });

  test("explains that an unknown city has no scene", async ({ page }) => {
    await page.goto("/experience/not-a-city");

    await expect(
      page.getByRole("heading", { name: "This experience is not available" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Return to the map" }).click();
    await expect(page).toHaveURL("/");
  });
});
