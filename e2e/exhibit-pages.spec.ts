import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

const siteUrl = "https://geefuoco.github.io/museum-portfolio/";

const exhibits = JSON.parse(
  readFileSync(new URL("../data/exhibits.json", import.meta.url), "utf8"),
) as {
  id: string;
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  media: { screenshot: string };
  links: { repo: string; live?: string };
}[];

for (const exhibit of exhibits) {
  test(`${exhibit.id} page carries its own share preview`, async ({ page }) => {
    await page.goto(`./exhibit/${exhibit.id}/`);
    await expect(page).toHaveTitle(exhibit.title);
    const preview = {
      'meta[name="description"]': exhibit.description,
      'meta[property="og:title"]': exhibit.title,
      'meta[property="og:description"]': exhibit.description,
      'meta[property="og:image"]': `${siteUrl}${exhibit.media.screenshot}`,
      'meta[property="og:url"]': `${siteUrl}exhibit/${exhibit.id}/`,
      'meta[name="twitter:card"]': "summary_large_image",
    };
    for (const [selector, content] of Object.entries(preview)) {
      await expect(page.locator(selector)).toHaveAttribute("content", content);
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${siteUrl}exhibit/${exhibit.id}/`,
    );
  });

  test(`${exhibit.id} page opens from the Catalogue, shows its content and leads back, without JavaScript`, async ({
    page,
    baseURL,
  }) => {
    await page.goto("./catalogue/");
    await page.getByRole("link", { name: exhibit.title, exact: true }).click();
    await expect(page).toHaveURL(`${baseURL}exhibit/${exhibit.id}/`);

    await expect(page.getByRole("heading", { level: 1, name: exhibit.title })).toBeVisible();
    await expect(page.getByText(exhibit.tagline, { exact: true })).toBeVisible();
    await expect(page.getByText(exhibit.description, { exact: true })).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveText(exhibit.tech);
    await expect(page.getByRole("link", { name: `Source of ${exhibit.title}` })).toHaveAttribute(
      "href",
      exhibit.links.repo,
    );
    const live = page.getByRole("link", { name: "Live site" });
    if (exhibit.links.live) {
      await expect(live).toHaveAttribute("href", exhibit.links.live);
    } else {
      await expect(live).toHaveCount(0);
    }
    const screenshot = page.getByRole("img", { name: `Screenshot of ${exhibit.title}` });
    const source = new URL((await screenshot.getAttribute("src")) ?? "", page.url());
    expect(source.href).toBe(`${baseURL}${exhibit.media.screenshot}`);
    const image = await page.request.get(source.href);
    expect(image.headers()["content-type"]).toContain("image/");

    await page.getByRole("link", { name: "Back to the Catalogue" }).click();
    await expect(page).toHaveURL(`${baseURL}catalogue/`);
  });
}
