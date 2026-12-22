import { expect, type Page, test } from "@playwright/test";

const product = "https://example.com/product/";

test.use({
  baseURL: "http://localhost:4174/",
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});

async function openMuseum(page: Page) {
  const requests: string[] = [];
  await page.route(product, async (route) => {
    requests.push(route.request().url());
    await route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Product</title><button>Paint</button>",
    });
  });
  await page.goto("./museum/");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  return { canvas, requests };
}

async function openMovingExhibit(page: Page) {
  const museum = await openMuseum(page);
  await museum.canvas.click({ position: { x: 1125, y: 260 } });
  const plaque = page.getByRole("dialog", { name: "Moving Exhibit" });
  await expect(plaque).toBeVisible();
  return { ...museum, plaque };
}

test("a Live Exhibit runs in a near-fullscreen overlay, and Close returns to the Museum", async ({
  page,
}) => {
  const { canvas, plaque, requests } = await openMovingExhibit(page);
  await expect(plaque.getByRole("link", { name: "Open live site" })).toBeHidden();
  expect(requests).toEqual([]);

  await plaque.getByRole("button", { name: "Run it here" }).click();
  const frame = plaque.locator('iframe[title="Moving Exhibit"]');
  await expect(frame.contentFrame().getByRole("button", { name: "Paint" })).toBeVisible();
  await expect(plaque.getByRole("heading", { name: "Moving Exhibit" })).toBeVisible();
  await expect(plaque.getByRole("status")).toBeHidden();
  const size = await frame.boundingBox();
  expect(size?.width).toBeGreaterThan(1200);
  expect(size?.height).toBeGreaterThan(600);

  await frame.contentFrame().getByRole("button", { name: "Paint" }).click();
  await plaque.getByRole("button", { name: "Close" }).click();
  await expect(plaque).toBeHidden();
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(canvas).toBeFocused();
  await expect(canvas).toHaveAttribute("data-x", "320");
  await expect(canvas).toHaveAttribute("data-y", "318");
});

test("the keyboard runs a Live Exhibit, goes back to Close and leaves with Escape", async ({
  page,
}) => {
  const { canvas, plaque } = await openMovingExhibit(page);
  const close = plaque.getByRole("button", { name: "Close" });
  await page.keyboard.press("Tab");
  await expect(plaque.getByRole("button", { name: "Run it here" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(close).toBeFocused();
  const paint = plaque.locator("iframe").contentFrame().getByRole("button", { name: "Paint" });
  await expect(paint).toBeVisible();
  await page.keyboard.press("d", { delay: 300 });
  await page.keyboard.press("Tab");
  await expect(paint).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(plaque).toBeHidden();
  await expect(canvas).toBeFocused();
  await expect(canvas).toHaveAttribute("data-x", "320");

  await canvas.click({ position: { x: 1125, y: 260 } });
  await expect(plaque.getByRole("button", { name: "Run it here" })).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("running a Live Exhibit stops the Plaque's video", async ({ page }) => {
  const { plaque } = await openMovingExhibit(page);
  const video = plaque.getByLabel("Video of Moving Exhibit");
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveJSProperty("paused", false);
  const playing = await video.elementHandle();
  await plaque.getByRole("button", { name: "Run it here" }).click();
  await expect
    .poll(() => playing?.evaluate((it) => it instanceof HTMLVideoElement && it.paused))
    .toBe(true);
});

test("an Exhibit that cannot run in the Museum offers no way to run it", async ({ page }) => {
  const { canvas } = await openMuseum(page);
  await canvas.click({ position: { x: 156, y: 220 } });
  const plaque = page.getByRole("dialog", { name: "Still Exhibit" });
  await expect(plaque).toBeVisible();
  await expect(plaque.getByRole("button", { name: "Run it here" })).toBeHidden();
  await expect(plaque.getByRole("link", { name: "Open live site" })).toBeHidden();
});

for (const { orientation, viewport } of [
  { orientation: "portrait", viewport: { width: 390, height: 844 } },
  { orientation: "landscape", viewport: { width: 844, height: 390 } },
]) {
  test(`a phone in ${orientation} gets one link to the live site instead`, async ({ browser }) => {
    const context = await browser.newContext({ viewport, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const { canvas } = await openMuseum(page);
    const box = await canvas.boundingBox();
    await page.touchscreen.tap(
      (box?.x ?? 0) + ((box?.width ?? 0) * 1125) / 1280,
      (box?.y ?? 0) + ((box?.height ?? 0) * 260) / 720,
    );
    const plaque = page.getByRole("dialog", { name: "Moving Exhibit" });
    await expect(plaque).toBeVisible();
    await expect(plaque.getByRole("button", { name: "Run it here" })).toBeHidden();
    await expect(plaque.getByRole("link", { name: /live site/i })).toHaveText(["Open live site"]);
    await expect(plaque.getByRole("link", { name: "Open live site" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
    await context.close();
  });
}
