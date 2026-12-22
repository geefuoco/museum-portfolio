import { expect, type Page, test } from "@playwright/test";

test.use({
  baseURL: "http://localhost:4174/",
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});

const art = /\/assets\/(station|walk|balcony)[^/]*\.png$/;

async function holdArt(page: Page) {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(art, async (route) => {
    await released;
    await route.continue();
  });
  return release;
}

for (const { id, title, x } of [
  { id: "still-exhibit", title: "Still Exhibit", x: "78" },
  { id: "moving-exhibit", title: "Moving Exhibit", x: "562" },
]) {
  test(`a deep link shows the page of ${title}, then opens the Museum at its Display`, async ({
    page,
    baseURL,
  }) => {
    const release = await holdArt(page);
    await page.goto(`./exhibit/${id}/`, { waitUntil: "domcontentloaded" });
    const heading = page.getByRole("heading", { level: 1, name: title });
    await expect(heading).toBeVisible();
    await expect(page.locator("#museum")).toHaveCount(0);

    release();
    const plaque = page.getByRole("dialog", { name: title });
    await expect(plaque).toBeVisible();
    await expect(page.locator("body > main")).toHaveJSProperty("inert", true);
    await expect(page).toHaveTitle(title);
    await expect(page).toHaveURL(`${baseURL}exhibit/${id}/`);
    const canvas = page.locator("#museum");
    await expect(canvas).toHaveAttribute("data-facing", "up");
    await expect(canvas).toHaveAttribute("data-x", x);
    await expect
      .poll(() =>
        plaque
          .getByRole("img", { name: `Screenshot of ${title}` })
          .evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);

    await page.keyboard.press("Escape");
    await expect(plaque).toBeHidden();
    await expect(canvas).toBeFocused();
    await expect(page.locator("#walk-hint")).toBeVisible();
    await page.keyboard.press("e");
    await expect(plaque).toBeVisible();
    await page.keyboard.press("Escape");
    await page.keyboard.press("s", { delay: 300 });
    await expect(canvas).toHaveAttribute("data-facing", "down");
  });
}

test("the Visitor goes back to the page by keyboard and enters the Museum again", async ({
  page,
}) => {
  await page.goto("./exhibit/still-exhibit/");
  const plaque = page.getByRole("dialog", { name: "Still Exhibit" });
  await expect(plaque).toBeVisible();
  await page.keyboard.press("Escape");
  const canvas = page.locator("#museum");
  await expect(canvas).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Read as a page" })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(canvas).toHaveCount(0);
  const heading = page.getByRole("heading", { level: 1, name: "Still Exhibit" });
  await expect(heading).toBeFocused();
  await expect(page.locator("body > main")).toHaveJSProperty("inert", false);
  await page.evaluate(() => scrollTo(0, 200));

  const enter = page.getByRole("button", { name: "See it in the Museum" });
  await enter.click();
  await expect(plaque).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Read as a page" }).click();
  await expect(enter).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(200);
});

test("a reader who has started on the page is offered the Museum instead", async ({ page }) => {
  const release = await holdArt(page);
  await page.goto("./exhibit/still-exhibit/", { waitUntil: "domcontentloaded" });
  await page.mouse.wheel(0, 200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  release();
  const enter = page.getByRole("button", { name: "See it in the Museum" });
  await expect(enter).toBeVisible();
  await expect(page.locator("#museum")).toHaveCount(0);
  await enter.click();
  await expect(page.getByRole("dialog", { name: "Still Exhibit" })).toBeVisible();
});

test("a phone keeps the page and fetches no Museum art or code", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.goto("./exhibit/still-exhibit/");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { level: 1, name: "Still Exhibit" })).toBeVisible();
  await expect(page.getByRole("button", { name: "See it in the Museum" })).toHaveCount(0);
  expect(requests.filter((path) => art.test(path) || path.includes("museum"))).toEqual([]);
  await context.close();
});

test("the page stays readable when the Museum's art cannot be fetched", async ({ page }) => {
  await page.route(art, (route) => route.abort());
  const failed = page.waitForEvent("console", (message) => message.type() === "error");
  await page.goto("./exhibit/still-exhibit/");
  await failed;
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { level: 1, name: "Still Exhibit" })).toBeVisible();
  await expect(page.locator("#museum")).toHaveCount(0);
  await page.getByRole("link", { name: "Back to the Catalogue" }).click();
  await expect(page.getByRole("heading", { name: "Exhibits", exact: true })).toBeVisible();
});
