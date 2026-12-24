import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const GPU_ROUNDING_TOLERANCE = { maxDiffPixelRatio: 0.005 };

test.use({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });

test("Museum preview draws the lit fixture Room at a whole-number scale", async ({ page }) => {
  await page.goto("./?fixture");
  await expect(page.getByRole("link", { name: "Catalogue", exact: true })).toBeVisible();
  const canvas = page.locator("canvas#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await expect(canvas).toHaveScreenshot("lit-fixture-room.png", GPU_ROUNDING_TOLERANCE);
});

test("station gallery responds to the keyboard and ignores mouse clicks", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await page.addStyleTag({ content: "#walk-hint { display: none }" });
  await expect(canvas).toHaveScreenshot("station.png", { maxDiffPixels: 150 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(canvas).toHaveAttribute("data-x", "320");
  await canvas.click({ position: { x: 750, y: 636 } });
  await page.waitForTimeout(400);
  await expect(canvas).toHaveAttribute("data-x", "320");
  await expect(canvas).toHaveAttribute("data-moving", "false");
  await page.keyboard.down("w");
  await expect(canvas).toHaveAttribute("data-facing", "up");
  await page.keyboard.up("w");
  await expect(canvas).toHaveAttribute("data-moving", "false");
});

test("the walking hint greets a Visitor and fades once they walk", async ({ page }) => {
  await page.goto("./");
  const hint = page.locator("#walk-hint");
  await expect(hint).toBeVisible();
  await expect(hint.locator("kbd:visible")).toHaveText(["W", "A", "S", "D"]);
  await page.waitForTimeout(1500);
  await expect(hint).toBeVisible();
  await page.keyboard.press("d", { delay: 200 });
  await expect(hint).toBeHidden({ timeout: 3000 });
});

test("the walking hint fades on its own when the Visitor stays still", async ({ page }) => {
  await page.goto("./");
  const hint = page.locator("#walk-hint");
  await expect(hint).toBeVisible();
  await expect(hint).toBeHidden({ timeout: 12_000 });
});

test("a touch Visitor sees no keyboard hint and tapping does not walk", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("./");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-x", "320");
  await expect(page.locator("#walk-hint")).toBeHidden();
  await canvas.tap({ position: { x: 84, y: 145 } });
  await page.waitForTimeout(400);
  await expect(canvas).toHaveAttribute("data-x", "320");
  await context.close();
});

test("keyboard diagonals move on both axes with the horizontal walk and settle on release", async ({
  page,
}) => {
  await page.goto("./");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await page.keyboard.down("ArrowLeft");
  await page.keyboard.down("ArrowUp");
  await expect(canvas).toHaveAttribute("data-facing", "left");
  await expect(canvas).toHaveAttribute("data-moving", "true");
  await expect.poll(async () => Number(await canvas.getAttribute("data-y"))).toBeLessThan(314);
  expect(Number(await canvas.getAttribute("data-x"))).toBeLessThan(316);
  await expect(canvas).toHaveAttribute("data-facing", "left");
  await page.keyboard.up("ArrowLeft");
  await expect(canvas).toHaveAttribute("data-facing", "up");
  await page.keyboard.down("ArrowRight");
  await expect(canvas).toHaveAttribute("data-facing", "right");
  await page.keyboard.up("ArrowUp");
  await page.keyboard.up("ArrowRight");
  await expect(canvas).toHaveAttribute("data-moving", "false");
});

test("the Avatar stops when Cmd is pressed, because a Mac never reports the walking key's release", async ({
  page,
}) => {
  await page.goto("./");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await page.keyboard.down("a");
  await expect(canvas).toHaveAttribute("data-moving", "true");
  await page.keyboard.down("Meta");
  await expect(canvas).toHaveAttribute("data-moving", "false", { timeout: 1000 });
});

test("the room and visitor keep a shared two-pixel grid", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  const walk = readFileSync(new URL("../src/render/walk.png", import.meta.url));
  const broken = await canvas.evaluate(
    async (canvas, walkUrl) => {
      if (!(canvas instanceof HTMLCanvasElement)) throw Error("Missing gallery canvas");
      const context = canvas.getContext("2d");
      if (!context) throw Error("Missing station renderer");
      const { width, height } = canvas;
      const pixels = new Uint32Array(context.getImageData(0, 0, width, height).data.buffer);
      for (let y = 0; y < height; y += 2)
        for (let x = 0; x < width; x += 2) {
          const i = y * width + x;
          if (
            pixels[i] !== pixels[i + 1] ||
            pixels[i] !== pixels[i + width] ||
            pixels[i] !== pixels[i + width + 1]
          )
            return { x, y };
        }
      const sheet = new Image();
      sheet.src = walkUrl;
      await sheet.decode();
      if (sheet.width !== 960 || sheet.height !== 320)
        throw Error("Expected 12 idle and 8 walk frames per direction");
      const mask = new OffscreenCanvas(sheet.width, sheet.height).getContext("2d");
      if (!mask) throw Error("Missing visitor mask");
      mask.drawImage(sheet, 0, 0);
      const poses = mask.getImageData(0, 0, sheet.width, sheet.height).data;
      const occupied = new Set<number>();
      const colors = new Uint32Array(poses.buffer);
      const border = new Set<number>();
      for (let y = 0; y < sheet.height; y++)
        for (let x = 0; x < sheet.width; x++) {
          const index = y * sheet.width + x;
          const alpha = poses[4 * index + 3];
          const neighbors = [
            x % 48 > 0 && colors[index - 1],
            x % 48 < 47 && colors[index + 1],
            y % 80 > 0 && colors[index - sheet.width],
            y % 80 < 79 && colors[index + sheet.width],
          ].filter(Boolean).length;
          if (!alpha && neighbors === 4) throw Error(`Visitor pinhole at ${x}, ${y}`);
          if (alpha === 0) continue;
          if (alpha !== 255) throw Error(`Partial visitor pixel at ${x}, ${y}`);
          if (!neighbors) throw Error(`Isolated visitor pixel at ${x}, ${y}`);
          if (neighbors < 4) border.add(colors[index]);
          occupied.add(Math.floor(y / 80) * 20 + Math.floor(x / 48));
        }
      if (border.size !== 1) throw Error("Expected one outline color on all silhouettes");
      if (occupied.size !== 80) throw Error("Expected all 80 visitor poses");
      for (let row = 0; row < 80; row++)
        for (let column = 0; column < 48; column++) {
          const alpha = poses[4 * ((80 + row) * sheet.width + column) + 3];
          if (alpha === 0) continue;
          const x = 640 + (column - 24) * 2;
          const y = 636 + (row - 76) * 2;
          const swatch = pixels[y * width + x];
          const lightingTolerance = 7;
          const original = colors[(80 + row) * sheet.width + column];
          for (const bits of [0, 8, 16])
            if (
              Math.abs(((original >>> bits) & 255) - ((swatch >>> bits) & 255)) > lightingTolerance
            )
              return { x, y };
          for (let j = 0; j < 2; j++)
            for (let i = 0; i < 2; i++) {
              if (pixels[(y + j) * width + x + i] !== swatch) return { x, y };
            }
        }
      return null;
    },
    `data:image/png;base64,${walk.toString("base64")}`,
  );
  expect(broken).toBeNull();
});

test("the gallery animates at rest and settles when reduced motion is requested", async ({
  page,
}) => {
  await page.goto("./");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  const samples = () =>
    canvas.evaluate((el) => {
      if (!(el instanceof HTMLCanvasElement)) throw Error("Missing canvas");
      const ctx = el.getContext("2d");
      if (!ctx) throw Error("Missing context");
      return Array.from(ctx.getImageData(472, 56, 60, 60).data);
    });
  const initial = await samples();
  await expect.poll(samples).not.toEqual(initial);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(
    () =>
      new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  const frozen = await samples();
  await page.waitForTimeout(200);
  expect(await samples()).toEqual(frozen);
});

test("idle breath moves the visitor's head while the soles stay planted", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  const sample = () =>
    canvas.evaluate((el) => {
      if (!(el instanceof HTMLCanvasElement)) throw Error("Missing gallery");
      const ctx = el.getContext("2d");
      if (!ctx) throw Error("Missing context");
      return {
        head: Array.from(ctx.getImageData(626, 508, 28, 20).data),
        shoes: Array.from(ctx.getImageData(622, 620, 36, 14).data),
      };
    });
  const rest = await sample();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(async () => (await sample()).head).not.toEqual(rest.head);
  expect((await sample()).shoes).toEqual(rest.shoes);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(async () => (await sample()).head).toEqual(rest.head);
});

test.describe("with an Exhibit only on the east pedestal", () => {
  const eastPiece = { x: 1050, y: 240, width: 152, height: 76 };

  async function sample(page: Page, area: typeof eastPiece) {
    return page.locator("#museum").evaluate((el, { x, y, width, height }) => {
      const ctx = el instanceof HTMLCanvasElement && el.getContext("2d");
      if (!ctx) throw Error("Missing gallery");
      return Array.from(ctx.getImageData(x, y, width, height).data);
    }, area);
  }

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("http://localhost:4174/one-display/");
    await expect(page.locator("#museum")).toHaveAttribute("data-ready", "true");
    await page.addStyleTag({ content: "#walk-hint { display: none }" });
  });

  test("the empty Display is not drawn", async ({ page }) => {
    await expect(page.locator("#museum")).toHaveScreenshot("empty-display.png", {
      maxDiffPixels: 150,
    });
  });

  test("the Avatar walks through the place of the empty Display", async ({ page }) => {
    const canvas = page.locator("#museum");
    await page.keyboard.down("w");
    await expect
      .poll(async () => Number((await canvas.getAttribute("data-y")) ?? NaN))
      .toBeLessThan(205);
    await page.keyboard.up("w");
    await page.keyboard.down("a");
    await expect(canvas).toHaveAttribute("data-x", "16", { timeout: 10_000 });
    await expect(canvas).toHaveAttribute("data-display", "");
  });

  test("the piece loops, and rests on its first frame under reduced motion", async ({ page }) => {
    const still = await sample(page, eastPiece);
    await page.waitForTimeout(1000);
    expect(await sample(page, eastPiece)).toEqual(still);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect.poll(() => sample(page, eastPiece)).not.toEqual(still);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => sample(page, eastPiece)).toEqual(still);
  });
});
