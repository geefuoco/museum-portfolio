import { expect, test } from "@playwright/test";

const GPU_ROUNDING_TOLERANCE = { maxDiffPixelRatio: 0.005 };

test.use({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });

test("Museum preview draws the lit fixture Room at a whole-number scale", async ({ page }) => {
  await page.goto("./museum/");
  await expect(page.getByRole("link", { name: "Catalogue", exact: true })).toBeVisible();
  const canvas = page.locator("canvas#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await expect(canvas).toHaveScreenshot("lit-fixture-room.png", GPU_ROUNDING_TOLERANCE);
});
