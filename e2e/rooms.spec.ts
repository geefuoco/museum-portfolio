import { expect, type Page, test } from "@playwright/test";

test.use({
  baseURL: "http://localhost:4174/",
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});

const annexArt = "**/annex-painting.png";

async function openMuseum(page: Page) {
  await page.goto("./museum/");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  return canvas;
}

async function walkToTheArch(page: Page) {
  await page.keyboard.down("w");
  await expect
    .poll(async () => Number((await page.locator("#museum").getAttribute("data-y")) ?? NaN), {
      timeout: 10_000,
    })
    .toBeLessThan(174);
}

async function watchForBlankFrames(page: Page) {
  await page.locator("#museum").evaluate((canvas) => {
    const ctx = canvas instanceof HTMLCanvasElement && canvas.getContext("2d");
    if (!ctx) throw Error("Missing gallery");
    canvas.dataset.blankFrames = "0";
    const look = () => {
      const [red] = ctx.getImageData(300, 160, 1, 1).data;
      if (red < 100) canvas.dataset.blankFrames = String(Number(canvas.dataset.blankFrames) + 1);
      requestAnimationFrame(look);
    };
    look();
  });
}

test("the Avatar walks through the arch into the other Room and back", async ({ page }) => {
  const canvas = await openMuseum(page);
  await expect(canvas).toHaveAttribute("data-room", "main-gallery");
  await watchForBlankFrames(page);
  await page.keyboard.down("w");
  await expect(canvas).toHaveAttribute("data-room", "annex", { timeout: 10_000 });
  await expect(canvas).toHaveAttribute("data-facing", "down");
  await page.waitForTimeout(600);
  await expect(canvas).toHaveAttribute("data-room", "annex");
  await expect(canvas).toHaveAttribute("data-x", "320");
  await expect(canvas).toHaveAttribute("data-y", "180");
  await page.keyboard.up("w");
  await expect(canvas).toHaveAttribute("data-moving", "false");

  await page.keyboard.down("w");
  await expect(canvas).toHaveAttribute("data-room", "main-gallery");
  await page.keyboard.up("w");
  await expect(canvas).toHaveAttribute("data-facing", "down");
  await expect(canvas).toHaveAttribute("data-blank-frames", "0");
});

test("each Room shows its own Exhibits and clears its own empty Displays", async ({ page }) => {
  const canvas = await openMuseum(page);
  const west = { position: { x: 156, y: 220 } };
  const east = { position: { x: 1125, y: 260 } };
  await canvas.click(west);
  await expect(page.getByRole("dialog", { name: "Still Exhibit" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.down("w");
  await expect(canvas).toHaveAttribute("data-room", "annex", { timeout: 10_000 });
  await page.keyboard.up("w");

  await canvas.click(west);
  await expect(page.getByRole("dialog")).toBeHidden();
  await canvas.click(east);
  await expect(page.getByRole("dialog", { name: "Annex Exhibit" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.down("a");
  await expect(canvas).toHaveAttribute("data-x", "34", { timeout: 10_000 });
  await expect(canvas).toHaveAttribute("data-display", "");
});

test("the old Room stays on show until the art of the next one is ready", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(annexArt, async (route) => {
    await released;
    await route.continue();
  });
  const canvas = await openMuseum(page);
  await watchForBlankFrames(page);
  await walkToTheArch(page);
  await page.waitForTimeout(500);
  await expect(canvas).toHaveAttribute("data-room", "main-gallery");
  release();
  await expect(canvas).toHaveAttribute("data-room", "annex");
  await expect(canvas).toHaveAttribute("data-blank-frames", "0");
});

test("the Avatar stays in its Room when the next one cannot be fetched, and can try again", async ({
  page,
}) => {
  let requests = 0;
  await page.route(annexArt, async (route) => {
    requests++;
    await route.abort();
  });
  const canvas = await openMuseum(page);
  await walkToTheArch(page);
  await page.waitForTimeout(500);
  expect(requests).toBe(1);
  await page.keyboard.up("w");
  await page.unroute(annexArt);
  await page.keyboard.press("s", { delay: 300 });
  await expect(canvas).toHaveAttribute("data-facing", "down");
  await expect(canvas).toHaveAttribute("data-room", "main-gallery");
  await page.keyboard.down("w");
  await expect(canvas).toHaveAttribute("data-room", "annex");
});

test("a deep link opens the Museum in the Room that holds the Exhibit", async ({ page }) => {
  await page.goto("./exhibit/annex-exhibit/");
  const plaque = page.getByRole("dialog", { name: "Annex Exhibit" });
  await expect(plaque).toBeVisible();
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-room", "annex");
  await expect(canvas).toHaveAttribute("data-display", "east-pedestal");
  await page.keyboard.press("Escape");
  await expect(plaque).toBeHidden();
  await page.keyboard.press("e");
  await expect(plaque).toBeVisible();
});
