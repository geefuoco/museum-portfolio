import { expect, type Page, test } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });

const barrier = "**/back-arch*.png";
const signFace = { x: 616, y: 274 };
const signYellow = [255, 184, 43, 255];

async function openMuseum(page: Page, url: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  return canvas;
}

function colourAt(page: Page, { x, y }: typeof signFace) {
  return page.locator("#museum").evaluate(
    (canvas, [x, y]) => {
      const ctx = canvas instanceof HTMLCanvasElement && canvas.getContext("2d");
      if (!ctx) throw Error("Missing gallery");
      return Array.from(ctx.getImageData(x, y, 1, 1).data);
    },
    [x, y],
  );
}

test("the arch to a Room Under Construction is roped off and stops the Avatar", async ({
  page,
}) => {
  const canvas = await openMuseum(page, "./museum/");
  expect(await colourAt(page, signFace)).toEqual(signYellow);
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.keyboard.down("w");
  await expect(canvas).toHaveAttribute("data-y", "172", { timeout: 10_000 });
  await page.waitForTimeout(500);
  await expect(canvas).toHaveAttribute("data-room", "main-gallery");
  await expect(canvas).toHaveAttribute("data-x", "320");
  await expect(canvas).toHaveAttribute("data-facing", "up");
  expect(requests).toEqual([]);
});

test("the arch opens once the Room behind it holds an Exhibit", async ({ page }) => {
  let barriers = 0;
  await page.route(barrier, async (route) => {
    barriers++;
    await route.continue();
  });
  const canvas = await openMuseum(page, "http://localhost:4174/museum/");
  expect(await colourAt(page, signFace)).not.toEqual(signYellow);
  expect(barriers).toBe(0);
  await page.keyboard.down("w");
  await expect(canvas).toHaveAttribute("data-room", "annex", { timeout: 10_000 });
});
