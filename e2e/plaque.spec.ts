import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const exhibits = JSON.parse(
  readFileSync(new URL("../data/exhibits.json", import.meta.url), "utf8"),
) as {
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  links: { repo: string; live?: string };
  display: { name: string };
}[];
const exhibit = exhibits.find(({ display }) => display.name === "west-pedestal");
if (!exhibit) throw Error("Expected an Exhibit on the west pedestal");

test.use({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });

async function openMuseum(page: Page) {
  await page.goto("./museum/");
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  return canvas;
}

async function walkToPedestal(page: Page, side: "west" | "east") {
  const canvas = page.locator("#museum");
  await page.keyboard.down("w");
  await page.waitForFunction(
    () => Number(document.querySelector<HTMLElement>("#museum")?.dataset.y) < 235,
  );
  await page.keyboard.up("w");
  await page.keyboard.down(side === "west" ? "a" : "d");
  await expect(canvas).toHaveAttribute("data-display", `${side}-pedestal`, { timeout: 10_000 });
}

test("walking up to a Display shows a cue, and the keyboard opens and closes its Plaque", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const canvas = await openMuseum(page);
  const plaque = page.getByRole("dialog", { name: exhibit.title });
  await page.keyboard.press("e");
  await expect(plaque).toBeHidden();
  await walkToPedestal(page, "west");
  await page.keyboard.up("a");
  await expect(canvas).toHaveAttribute("data-moving", "false");
  await expect(page).toHaveScreenshot("display-cue.png", {
    clip: { x: 96, y: 84, width: 120, height: 66 },
    maxDiffPixels: 80,
  });

  await page.keyboard.press("e");
  await expect(plaque).toBeVisible();
  const close = plaque.getByRole("button", { name: "Close" });
  await expect(close).toBeFocused();
  await expect(plaque.getByText(exhibit.tagline, { exact: true })).toBeVisible();
  await expect(plaque.getByText(exhibit.description, { exact: true })).toBeVisible();
  await expect(plaque.getByRole("listitem")).toHaveText(exhibit.tech);
  await expect(
    plaque.getByRole("img", { name: `Screenshot of ${exhibit.title}` }),
  ).toHaveJSProperty("complete", true);
  await expect(plaque.getByRole("link", { name: "Source" })).toHaveAttribute(
    "href",
    exhibit.links.repo,
  );
  await page.keyboard.press("Escape");
  await expect(plaque).toBeHidden();
  await expect(canvas).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(close).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(plaque).toBeHidden();
  await expect(canvas).toBeFocused();
});

test("the Avatar stays put while a Plaque is open and after it closes", async ({ page }) => {
  const canvas = await openMuseum(page);
  await walkToPedestal(page, "west");
  await page.keyboard.press("e");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(canvas).toHaveAttribute("data-moving", "false");
  const x = await canvas.getAttribute("data-x");
  await page.keyboard.up("a");
  await page.keyboard.press("d", { delay: 300 });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.waitForTimeout(300);
  await expect(canvas).toHaveAttribute("data-x", x ?? "");
  await expect(canvas).toHaveAttribute("data-moving", "false");
});

test("clicking a Display opens its Plaque without walking the Avatar there", async ({ page }) => {
  const canvas = await openMuseum(page);
  await canvas.hover({ position: { x: 640, y: 440 } });
  await expect(canvas).toHaveCSS("cursor", "auto");
  await canvas.hover({ position: { x: 156, y: 220 } });
  await expect(canvas).toHaveCSS("cursor", "pointer");
  await canvas.click({ position: { x: 156, y: 220 } });
  const plaque = page.getByRole("dialog", { name: exhibit.title });
  await expect(plaque).toBeVisible();
  await plaque.getByRole("button", { name: "Close" }).click();
  await expect(plaque).toBeHidden();
  await expect(canvas).toBeFocused();
  await expect(canvas).toHaveAttribute("data-x", "320");
  await expect(canvas).toHaveAttribute("data-y", "318");
});

test("tapping a Display in portrait opens a Plaque that scrolls to its links", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 480 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const canvas = await openMuseum(page);
  await canvas.tap({ position: { x: 48, y: 67 } });
  const plaque = page.getByRole("dialog", { name: exhibit.title });
  await expect(plaque).toBeVisible();
  const source = plaque.getByRole("link", { name: "Source" });
  await source.scrollIntoViewIfNeeded();
  await expect(source).toBeInViewport();
  await expect(plaque.getByRole("button", { name: "Close" })).toBeInViewport();
  await expect(canvas).toHaveAttribute("data-x", "320");
  await context.close();
});

test.describe("with an Exhibit on both pedestals", () => {
  test.use({ baseURL: "http://localhost:4174/" });

  for (const { side, key, title } of [
    { side: "west", key: "a", title: "Still Exhibit" },
    { side: "east", key: "d", title: "Moving Exhibit" },
  ] as const) {
    test(`the ${side} pedestal opens the Plaque of its own Exhibit`, async ({ page }) => {
      await openMuseum(page);
      await walkToPedestal(page, side);
      await page.keyboard.up(key);
      await page.keyboard.press("e");
      const plaque = page.getByRole("dialog", { name: title });
      await expect(plaque).toBeVisible();
      await expect
        .poll(() =>
          plaque
            .getByRole("img", { name: `Screenshot of ${title}` })
            .evaluate((image: HTMLImageElement) => image.naturalWidth),
        )
        .toBeGreaterThan(0);
    });
  }

  test("a Plaque plays its video, and closing it stops the video", async ({ page }) => {
    const canvas = await openMuseum(page);
    await canvas.click({ position: { x: 1125, y: 260 } });
    const video = page
      .getByRole("dialog", { name: "Moving Exhibit" })
      .getByLabel("Video of Moving Exhibit");
    await video.scrollIntoViewIfNeeded();
    await expect(video).toHaveJSProperty("paused", false);
    const playing = await video.elementHandle();
    await page.keyboard.press("Escape");
    await expect
      .poll(() => playing?.evaluate((it) => it instanceof HTMLVideoElement && it.paused))
      .toBe(true);
  });

  test("a Plaque's video waits for the Visitor when reduced motion is requested", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const canvas = await openMuseum(page);
    await canvas.click({ position: { x: 1125, y: 260 } });
    const video = page.getByLabel("Video of Moving Exhibit");
    await video.scrollIntoViewIfNeeded();
    await expect.poll(() => video.evaluate((it: HTMLVideoElement) => it.readyState)).toBe(4);
    await expect(video).toHaveJSProperty("paused", true);
  });
});
