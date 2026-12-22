import { expect, type Page, test } from "@playwright/test";

test.use({
  baseURL: "http://localhost:4174/",
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});

async function openMuseum(page: Page) {
  await page.goto("./museum/");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  return canvas;
}

test("walking up to the Founder Statue shows a cue, and the keyboard opens its Plaque", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const canvas = await openMuseum(page);
  await page.keyboard.down("d");
  await page.waitForFunction(
    () => Number(document.querySelector<HTMLElement>("#museum")?.dataset.x) > 425,
  );
  await page.keyboard.up("d");
  await page.keyboard.down("w");
  await expect(canvas).toHaveAttribute("data-y", "212", { timeout: 10_000 });
  await page.keyboard.up("w");
  await expect(canvas).toHaveAttribute("data-moving", "false");
  await expect(page).toHaveScreenshot("founder-statue-cue.png", {
    clip: { x: 800, y: 170, width: 120, height: 66 },
    maxDiffPixels: 80,
  });

  await page.keyboard.press("e");
  const plaque = page.getByRole("dialog", { name: "Your Name" });
  await expect(plaque.getByText("A short bio goes here.", { exact: true })).toBeVisible();
  await expect(plaque.getByRole("link", { name: "you@example.com" })).toHaveAttribute(
    "href",
    "mailto:you@example.com",
  );
  await page.keyboard.press("Escape");
  await expect(plaque).toBeHidden();
  await expect(canvas).toBeFocused();
});

test("the pointer shows that the Founder Statue can be clicked, and a click opens its Plaque", async ({
  page,
}) => {
  const canvas = await openMuseum(page);
  await canvas.hover({ position: { x: 860, y: 300 } });
  await expect(canvas).toHaveCSS("cursor", "pointer");
  await canvas.click({ position: { x: 860, y: 300 } });
  await expect(page.getByRole("dialog", { name: "Your Name" })).toBeVisible();
  await expect(canvas).toHaveAttribute("data-x", "320");
});
