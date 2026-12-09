import { expect, test } from "@playwright/test";

test("production build shows the placeholder page", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "Museum Portfolio" })).toBeVisible();
});
