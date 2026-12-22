import { expect, test, type Page } from "@playwright/test";

test.use({
  baseURL: "http://localhost:4174/",
  viewport: { width: 390, height: 180 },
  hasTouch: true,
  isMobile: true,
});

const pages = [
  { name: "Catalogue", path: "./catalogue/" },
  { name: "Exhibit page", path: "./exhibit/moving-exhibit/" },
];

function recordVideoRequests(page: Page): string[] {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/exhibits/loop.webm")) {
      requests.push(request.url());
    }
  });
  return requests;
}

for (const { name, path } of pages) {
  test(`${name} fetches and plays an Exhibit video only once a Visitor scrolls near`, async ({
    page,
  }) => {
    const requests = recordVideoRequests(page);
    await page.goto(path);
    const video = page.getByLabel("Video of Moving Exhibit");
    await expect(video).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(requests).toEqual([]);
    await expect(video).not.toHaveAttribute("src");

    await video.scrollIntoViewIfNeeded();
    await expect(video).toHaveJSProperty("paused", false);
    await expect(video).toHaveJSProperty("muted", true);
    await expect(video).toHaveJSProperty("loop", true);
    await expect(video).toHaveJSProperty("controls", true);
    expect(requests.length).toBeGreaterThan(0);
  });
}

test("an Exhibit video waits for the Visitor when reduced motion is requested", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./exhibit/moving-exhibit/");
  const video = page.getByLabel("Video of Moving Exhibit");
  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => video.evaluate((it: HTMLVideoElement) => it.readyState)).toBe(4);
  await expect(video).toHaveJSProperty("paused", true);
  await expect(video).toHaveJSProperty("controls", true);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("an Exhibit video is reachable through a link", async ({ page }) => {
    await page.goto("./exhibit/moving-exhibit/");
    await expect(page.getByLabel("Video of Moving Exhibit")).toBeHidden();
    const link = page.getByRole("link", { name: "Watch the video of Moving Exhibit" });
    const source = new URL((await link.getAttribute("href")) ?? "", page.url());
    const response = await page.request.get(source.href);
    expect(response.headers()["content-type"]).toBe("video/webm");
  });
});
