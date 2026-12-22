import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

const profile = JSON.parse(
  readFileSync(new URL("../data/profile.json", import.meta.url), "utf8"),
) as { name: string; bio: string; email: string };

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

test("Catalogue header shows the author's name, bio and email without JavaScript", async ({
  page,
}) => {
  await page.goto("./catalogue/");
  const header = page.locator("header");
  await expect(header.getByRole("heading", { level: 2, name: profile.name })).toBeVisible();
  await expect(header.getByText(profile.bio)).toBeVisible();
  await expect(header.getByRole("link", { name: profile.email })).toHaveAttribute(
    "href",
    `mailto:${profile.email}`,
  );
});

test("Catalogue lists every Exhibit in file order with its details, without JavaScript", async ({
  page,
}) => {
  await page.goto("./catalogue/");
  const articles = page.locator("section ol > li > article");
  await expect(articles).toHaveCount(exhibits.length);
  for (const [index, exhibit] of exhibits.entries()) {
    const article = articles.nth(index);
    await expect(article.getByRole("heading", { level: 3, name: exhibit.title })).toBeVisible();
    await expect(article.getByText(exhibit.tagline)).toBeVisible();
    await expect(article.getByText(exhibit.description)).toBeVisible();
    for (const name of exhibit.tech) {
      await expect(article.getByRole("listitem").filter({ hasText: name })).toBeVisible();
    }
    const screenshot = article.getByRole("img", { name: `Screenshot of ${exhibit.title}` });
    await expect(screenshot).toHaveAttribute("src", `../${exhibit.media.screenshot}`);
    await expect(article.getByRole("link", { name: "Source" })).toHaveAttribute(
      "href",
      exhibit.links.repo,
    );
    const live = article.getByRole("link", { name: "Live site" });
    if (exhibit.links.live) {
      await expect(live).toHaveAttribute("href", exhibit.links.live);
    } else {
      await expect(live).toHaveCount(0);
    }
  }
});

test("Catalogue has one top heading, its landmarks and a Source link to the museum's own code", async ({
  page,
}) => {
  await page.goto("./catalogue/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Museum Portfolio");
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Source of this museum" }),
  ).toHaveAttribute("href", "https://github.com/geefuoco/museum-portfolio");
});

test("Catalogue and Exhibit pages fit a narrow phone without sideways scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["./catalogue/", ...exhibits.map(({ id }) => `./exhibit/${id}/`)]) {
    await page.goto(path);
    const width = await page.evaluate("document.documentElement.scrollWidth");
    expect(width).toBe(320);
  }
});
