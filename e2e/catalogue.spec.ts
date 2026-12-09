import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

const profile = JSON.parse(
  readFileSync(new URL("../data/profile.json", import.meta.url), "utf8"),
) as { name: string; bio: string; email: string };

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
