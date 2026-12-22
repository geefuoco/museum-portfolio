import { expect, test } from "@playwright/test";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the root page is the Catalogue and leads to the Museum as a preview", async ({
    page,
    baseURL,
  }) => {
    await page.goto("./");
    await expect(page.getByRole("heading", { name: "Exhibits", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Museum Preview" })).toBeVisible();
    await page.getByRole("link", { name: "Enter the Museum" }).click();
    await expect(page).toHaveURL(`${baseURL}museum/`);
  });
});

test("the skip link is the Museum's first stop and reaches the Catalogue by keyboard", async ({
  page,
  baseURL,
}) => {
  await page.goto("./museum/");
  const skipLink = page.getByRole("link", { name: "Skip the Museum and go to the Catalogue" });
  await expect(skipLink).not.toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(`${baseURL}`);
  await expect(page.getByRole("heading", { name: "Exhibits", exact: true })).toBeVisible();
});

for (const { name, width, height } of [
  { name: "portrait", width: 320, height: 640 },
  { name: "landscape", width: 640, height: 320 },
]) {
  test(`the Catalogue button stays on screen on a ${name} phone, clear of the skip link`, async ({
    page,
    baseURL,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("./museum/");
    await expect(
      page.getByRole("link", { name: "Skip the Museum and go to the Catalogue" }),
    ).not.toBeInViewport();
    const button = page.getByRole("link", { name: "Catalogue", exact: true });
    await expect(button).toBeInViewport({ ratio: 1 });
    await button.click();
    await expect(page).toHaveURL(`${baseURL}`);
  });
}
