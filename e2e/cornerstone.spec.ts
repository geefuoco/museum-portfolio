import { expect, type Locator, test } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });

const stone = { x: 410, y: 296 };

function pillarFoot(canvas: Locator) {
  return canvas.evaluate((el) => {
    const ctx = el instanceof HTMLCanvasElement && el.getContext("2d");
    if (!ctx) throw Error("Missing gallery");
    return ctx.getImageData(320, 120, 180, 60).data.join();
  });
}

test("the keyboard opens the Cornerstone, and nothing gives it away", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./museum/");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  const before = await pillarFoot(canvas);
  await canvas.hover({ position: stone });
  await expect(canvas).toHaveCSS("cursor", "auto");

  await page.keyboard.down("a");
  await expect
    .poll(async () => Number((await canvas.getAttribute("data-x")) ?? NaN))
    .toBeLessThan(215);
  await page.keyboard.up("a");
  await page.keyboard.down("w");
  await expect(canvas).toHaveAttribute("data-y", "172", { timeout: 10_000 });
  await page.keyboard.up("w");
  await expect(canvas).toHaveAttribute("data-moving", "false");
  await expect(canvas).toHaveAttribute("data-display", "");
  expect((await pillarFoot(canvas)) === before).toBe(true);

  await page.keyboard.press("e");
  const plaque = page.getByRole("dialog", { name: "Cornerstone" });
  await expect(plaque.getByText("How this Museum is built.")).toBeVisible();
  await expect(plaque.getByRole("link", { name: "Source of this Museum" })).toHaveAttribute(
    "href",
    "https://github.com/geefuoco/museum-portfolio",
  );
  await page.keyboard.press("Escape");
  await expect(plaque).toBeHidden();
  await expect(canvas).toBeFocused();
});

test("clicking the Cornerstone opens it from anywhere in the Room", async ({ page }) => {
  await page.goto("./museum/");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await canvas.click({ position: stone });
  await expect(page.getByRole("dialog", { name: "Cornerstone" })).toBeVisible();
  await expect(canvas).toHaveAttribute("data-x", "320");
});
