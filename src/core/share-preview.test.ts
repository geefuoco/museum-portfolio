import { expect, it } from "vitest";
import { cataloguePreview, museumPreview, renderSharePreview } from "./share-preview";

const siteUrl = "https://museum.example.com/portfolio/";
const profile = {
  name: "Ada Lovelace",
  bio: "Writes engines for pixel-art worlds.",
  email: "ada@example.com",
};

it("names the author and gives their bio when the Museum is shared", () => {
  expect(museumPreview(profile, siteUrl)).toEqual({
    title: "Ada Lovelace - The Lamplight Museum",
    description:
      "Writes engines for pixel-art worlds. Walk around a pixel-art Museum where each project is an Exhibit.",
    image: "https://museum.example.com/portfolio/museum.png",
    url: "https://museum.example.com/portfolio/",
  });
});

it("names the author when the Catalogue is shared, at its own URL", () => {
  expect(cataloguePreview(profile, siteUrl)).toEqual({
    title: "Ada Lovelace - Catalogue",
    description: "Every Exhibit by Ada Lovelace, with links to the live products and their source.",
    image: "https://museum.example.com/portfolio/museum.png",
    url: "https://museum.example.com/portfolio/catalogue/",
  });
});

it("escapes every value in the tags", () => {
  const hostile = `"><script>'&`;
  const safe = "&quot;&gt;&lt;script&gt;&#39;&amp;";
  const html = renderSharePreview({
    title: hostile,
    description: hostile,
    image: hostile,
    url: hostile,
  });
  expect(html).not.toContain("<script>");
  expect(html).toContain(`<title>${safe}</title>`);
  expect(html).toContain(`<link rel="canonical" href="${safe}">`);
});
