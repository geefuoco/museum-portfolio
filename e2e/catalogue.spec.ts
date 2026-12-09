import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("Catalogue header shows the author's name, bio and email without JavaScript", async ({
  page,
}) => {
  await page.goto("./");
  const header = page.locator("header");
  await expect(header.getByRole("heading", { level: 2, name: "Your Name" })).toBeVisible();
  await expect(header.getByText("A short bio goes here.")).toBeVisible();
  await expect(header.getByRole("link", { name: "you@example.com" })).toHaveAttribute(
    "href",
    "mailto:you@example.com",
  );
});
