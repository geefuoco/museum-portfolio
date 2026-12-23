import { expect, type Locator, type Page, test } from "@playwright/test";

test.use({
  baseURL: "http://localhost:4174/",
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});

async function openMuseum(page: Page) {
  await page.goto("./");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  return canvas;
}

async function countChangedFrames(page: Page) {
  return page.locator("#museum").evaluate(async (canvas) => {
    const ctx = canvas instanceof HTMLCanvasElement && canvas.getContext("2d");
    if (!ctx) throw Error("Missing gallery");
    const picture = () => new Uint32Array(ctx.getImageData(0, 0, 1280, 720).data.buffer);
    const first = picture();
    const end = performance.now() + 1200;
    let changed = 0;
    while (performance.now() < end) {
      await new Promise(requestAnimationFrame);
      const now = picture();
      if (now.some((pixel, index) => pixel !== first[index])) changed++;
    }
    return changed;
  });
}

function clickAndMeasurePlaque(target: Locator, at?: { clientX: number; clientY: number }) {
  return target.evaluate((element, at) => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, ...at }));
    const plaque = document.querySelector("dialog");
    if (!plaque) throw Error("Missing Plaque");
    return {
      width: plaque.getBoundingClientRect().width,
      opacity: getComputedStyle(plaque).opacity,
      animations: document.getAnimations().length,
    };
  }, at);
}

async function readMovingExhibit(page: Page) {
  await page.goto("./exhibit/moving-exhibit/");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Read as a page" }).click();
  const video = page.locator("body > main").getByLabel("Video of Moving Exhibit");
  await video.scrollIntoViewIfNeeded();
  return video;
}

async function expectFramesPlayed(video: Locator) {
  await expect
    .poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThan(0);
}

test.describe("when the Visitor prefers reduced motion", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("the Museum does not change while the Visitor does nothing", async ({ page }) => {
    const canvas = await openMuseum(page);
    expect(await countChangedFrames(page)).toBe(0);

    await page.keyboard.down("w");
    await expect
      .poll(async () => Number((await canvas.getAttribute("data-y")) ?? NaN))
      .toBeLessThan(235);
    await page.keyboard.up("w");
    await page.keyboard.down("a");
    await expect(canvas).toHaveAttribute("data-display", "west-pedestal", { timeout: 10_000 });
    await page.keyboard.up("a");
    await expect(canvas).toHaveAttribute("data-moving", "false");
    expect(await countChangedFrames(page)).toBe(0);
  });

  test("a Plaque and a Live Exhibit open at once", async ({ page }) => {
    await page.route("https://example.com/product/", (route) =>
      route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Product</title>" }),
    );
    const canvas = await openMuseum(page);
    const plaque = page.getByRole("dialog", { name: "Moving Exhibit" });
    const opened = await clickAndMeasurePlaque(canvas, { clientX: 1125, clientY: 260 });
    expect(opened).toEqual({ width: 672, opacity: "1", animations: 0 });
    const running = await clickAndMeasurePlaque(
      plaque.getByRole("button", { name: "Run it here" }),
    );
    expect(running).toEqual({ width: 1256, opacity: "1", animations: 0 });
  });

  test("the next Room replaces the last one without a crossfade", async ({ page }) => {
    const canvas = await openMuseum(page);
    const pictures = canvas.evaluate(async (el) => {
      const ctx = el instanceof HTMLCanvasElement && el.getContext("2d");
      if (!ctx) throw Error("Missing gallery");
      const westSide = () => ctx.getImageData(0, 0, 500, 440).data.join();
      while (el.dataset.room !== "annex") await new Promise(requestAnimationFrame);
      const arriving = westSide();
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { arriving, settled: westSide() };
    });
    await page.keyboard.down("w");
    const { arriving, settled } = await pictures;
    expect(arriving === settled).toBe(true);
  });
});

test.describe("when the Visitor asks for reduced motion while a video plays", () => {
  test("the video in a Plaque pauses", async ({ page }) => {
    const canvas = await openMuseum(page);
    await canvas.click({ position: { x: 1125, y: 260 } });
    const video = page.getByRole("dialog").getByLabel("Video of Moving Exhibit");
    await video.scrollIntoViewIfNeeded();
    await expect(video).toHaveJSProperty("paused", false);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(video).toHaveJSProperty("paused", true);
  });

  test("the video on an Exhibit page stays paused after a visit to the Museum", async ({
    page,
  }) => {
    const video = await readMovingExhibit(page);
    await expect(video).toHaveJSProperty("paused", false);
    await page.getByRole("button", { name: "See it in the Museum" }).click();
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Read as a page" }).click();
    await page.waitForTimeout(300);
    await expect(video).toHaveJSProperty("paused", true);
  });
});

test("a video still loading when the Museum opens plays on return to the Exhibit page", async ({
  page,
}) => {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/loop.webm", async (route) => {
    await released;
    await route.continue();
  });
  const video = await readMovingExhibit(page);
  await expect(video).toHaveAttribute("src", /loop\.webm$/);
  await page.getByRole("button", { name: "See it in the Museum" }).click();
  await page.keyboard.press("Escape");
  release();
  await page.getByRole("button", { name: "Read as a page" }).click();
  await expectFramesPlayed(video);
});

test("a video the Visitor paused stays paused on return to the Exhibit page", async ({ page }) => {
  const video = await readMovingExhibit(page);
  await expectFramesPlayed(video);
  await video.evaluate((el: HTMLVideoElement) => el.pause());
  await page.getByRole("button", { name: "See it in the Museum" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Read as a page" }).click();
  await page.waitForTimeout(300);
  await expect(video).toHaveJSProperty("paused", true);
});
