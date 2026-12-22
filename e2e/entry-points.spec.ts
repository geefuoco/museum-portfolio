import { expect, type Page, test } from "@playwright/test";

const fixtureSite = "http://localhost:4174/";
const siteUrl = "https://geefuoco.github.io/museum-portfolio/";
const phone = { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true };

async function expectAuthorAndWayToCatalogue(page: Page) {
  await expect(page.getByRole("heading", { level: 1, name: "Your Name" })).toBeInViewport();
  await expect(page.getByText("A short bio goes here.")).toBeInViewport();
  await expect(page.getByRole("link", { name: "you@example.com" })).toHaveAttribute(
    "href",
    "mailto:you@example.com",
  );
  const work = page.getByRole("link", { name: "See the work in the Catalogue" });
  await expect(work).toBeInViewport({ ratio: 1 });
  await work.click();
  await expect(page).toHaveURL(`${fixtureSite}catalogue/`);
  await expect(page.getByRole("heading", { name: "Exhibits", exact: true })).toBeVisible();
}

test("the root opens the Museum at its entrance, with nothing over the gallery", async ({
  page,
}) => {
  await page.goto(fixtureSite);
  const canvas = page.locator("#museum");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await expect(canvas).toHaveAttribute("data-x", "320");
  await expect(page.getByRole("heading", { name: "Your Name" })).toBeHidden();
});

for (const { name, path, preview } of [
  {
    name: "root",
    path: "",
    preview: {
      title: "Your Name - The Lamplight Museum",
      description:
        "A short bio goes here. Walk around a pixel-art Museum where each project is an Exhibit.",
      url: siteUrl,
    },
  },
  {
    name: "Catalogue",
    path: "catalogue/",
    preview: {
      title: "Your Name - Catalogue",
      description: "Every Exhibit by Your Name, with links to the live products and their source.",
      url: `${siteUrl}catalogue/`,
    },
  },
]) {
  test(`the ${name} names the author when it is shared`, async ({ page }) => {
    await page.goto(`${fixtureSite}${path}`);
    await expect(page).toHaveTitle(preview.title);
    for (const [selector, content] of [
      ['meta[name="description"]', preview.description],
      ['meta[property="og:title"]', preview.title],
      ['meta[property="og:description"]', preview.description],
      ['meta[property="og:url"]', preview.url],
      ['meta[property="og:image"]', `${siteUrl}museum.png`],
      ['meta[name="twitter:card"]', "summary_large_image"],
    ]) {
      await expect(page.locator(selector)).toHaveAttribute("content", content);
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", preview.url);
  });
}

test("the share preview's image is part of the site", async ({ page }) => {
  const image = await page.request.get("./museum.png");
  expect(image.headers()["content-type"]).toBe("image/png");
});

for (const javaScriptEnabled of [true, false]) {
  test.describe(`${javaScriptEnabled ? "with" : "without"} JavaScript`, () => {
    test.use({ javaScriptEnabled });

    test("the former Museum URL leads to the Museum at the root", async ({ page, baseURL }) => {
      await page.goto("./museum/");
      await expect(page).toHaveURL(`${baseURL}`);
    });
  });
}

test("going back from the Museum skips its former URL", async ({ page, baseURL }) => {
  await page.goto("./catalogue/");
  await page.goto("./museum/");
  await expect(page).toHaveURL(`${baseURL}`);
  await page.goBack();
  await expect(page).toHaveURL(`${baseURL}catalogue/`);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the Catalogue leads to the Museum", async ({ page, baseURL }) => {
    await page.goto("./catalogue/");
    await page.getByRole("link", { name: "Enter the Museum" }).click();
    await expect(page).toHaveURL(`${baseURL}`);
  });

  test("the root introduces the author and leads to the Catalogue", async ({ page }) => {
    await page.goto(fixtureSite);
    await expect(page.getByText("The Museum could not open in this browser.")).toBeVisible();
    await expectAuthorAndWayToCatalogue(page);
  });
});

test("the root introduces the author when the Museum's art cannot be fetched", async ({ page }) => {
  await page.route(/\/assets\/.*\.png$/, (route) => route.abort());
  await page.goto(fixtureSite);
  await expect(page.getByText("The Museum could not open in this browser.")).toBeVisible();
  await expect(page.locator("#museum")).toBeHidden();
  await expectAuthorAndWayToCatalogue(page);
});

test("the root introduces the author when the browser has no Canvas", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto(fixtureSite);
  await expect(page.getByText("The Museum could not open in this browser.")).toBeVisible();
  await expectAuthorAndWayToCatalogue(page);
});

test.describe("on a phone", () => {
  test.use(phone);

  test("the root shows the gallery, the author and the Catalogue at once", async ({ page }) => {
    await page.goto(fixtureSite);
    await expect(page.locator("#museum")).toHaveAttribute("data-ready", "true");
    await expect(page.locator("#museum")).toBeInViewport({ ratio: 1 });
    await expectAuthorAndWayToCatalogue(page);
  });

  test("tapping an Exhibit at the root opens its Plaque", async ({ page }) => {
    await page.goto(fixtureSite);
    const canvas = page.locator("#museum");
    await expect(canvas).toHaveAttribute("data-ready", "true");
    await canvas.tap({ position: { x: 45, y: 75 } });
    await expect(page.getByRole("dialog", { name: "Still Exhibit" })).toBeVisible();
  });
});

test("the Catalogue fetches no Museum code or art", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.goto(`${fixtureSite}catalogue/`);
  await page.waitForLoadState("networkidle");
  const scripts = requests.filter((path) => path.endsWith(".js"));
  expect(scripts).toEqual([expect.stringMatching(/^\/assets\/exhibit-video-/)]);
  expect(requests.filter((path) => path.endsWith(".png"))).toEqual([]);
});

test("the skip link is the Museum's first stop and reaches the Catalogue by keyboard", async ({
  page,
  baseURL,
}) => {
  await page.goto("./");
  const skipLink = page.getByRole("link", { name: "Skip the Museum and go to the Catalogue" });
  await expect(skipLink).not.toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(`${baseURL}catalogue/`);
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
    await page.goto("./");
    await expect(
      page.getByRole("link", { name: "Skip the Museum and go to the Catalogue" }),
    ).not.toBeInViewport();
    const button = page.getByRole("link", { name: "Catalogue", exact: true });
    await expect(button).toBeInViewport({ ratio: 1 });
    await button.click();
    await expect(page).toHaveURL(`${baseURL}catalogue/`);
  });
}
