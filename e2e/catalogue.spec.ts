import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

const profile = JSON.parse(
  readFileSync(new URL("../data/profile.json", import.meta.url), "utf8"),
) as { name: string; bio: string; email: string };

const exhibits = JSON.parse(
  readFileSync(new URL("../data/exhibits.json", import.meta.url), "utf8"),
) as {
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
  await page.goto("./");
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
  await page.goto("./");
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
    await expect(screenshot).toHaveAttribute("src", `./${exhibit.media.screenshot}`);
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
