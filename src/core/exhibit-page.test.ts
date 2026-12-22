import { describe, expect, it } from "vitest";
import type { Exhibit } from "./exhibit";
import { exhibitPagePath, renderExhibitPage } from "./exhibit-page";

const siteUrl = "https://museum.example.com/portfolio/";

const pixelTracker: Exhibit = {
  id: "pixel-tracker",
  title: "Pixel Tracker",
  tagline: "Habits as pixel-art quests.",
  description: "A habit tracker that turns daily goals into a pixel-art adventure.",
  tech: ["TypeScript", "Vite"],
  links: {
    repo: "https://github.com/example/pixel-tracker",
    live: "https://pixel-tracker.example.com",
  },
  media: { screenshot: "exhibits/pixel-tracker/screenshot.png" },
  painting: "exhibits/pixel-tracker/painting.png",
  display: { room: "main-gallery", name: "north-wall" },
};

describe("exhibitPagePath", () => {
  it("places an Exhibit page in a folder named after its id", () => {
    expect(exhibitPagePath("pixel-tracker")).toBe("exhibit/pixel-tracker/");
  });
});

describe("renderExhibitPage", () => {
  it("describes the Exhibit in its title and share-preview meta tags", () => {
    const page = renderExhibitPage(pixelTracker, siteUrl);
    const description = "A habit tracker that turns daily goals into a pixel-art adventure.";
    expect(page).toContain("<title>Pixel Tracker</title>");
    expect(page).toContain(`<meta name="description" content="${description}">`);
    expect(page).toContain('<meta property="og:title" content="Pixel Tracker">');
    expect(page).toContain(`<meta property="og:description" content="${description}">`);
    expect(page).toContain(
      '<meta property="og:image" content="https://museum.example.com/portfolio/exhibits/pixel-tracker/screenshot.png">',
    );
    expect(page).toContain(
      '<meta property="og:url" content="https://museum.example.com/portfolio/exhibit/pixel-tracker/">',
    );
    expect(page).toContain('<meta name="twitter:card" content="summary_large_image">');
  });

  it("shows the Exhibit's content and links back to the Catalogue, relative to its folder", () => {
    expect(renderExhibitPage(pixelTracker, siteUrl)).toContain(
      '<main><p><a href="../../">Back to the Catalogue</a></p><article>' +
        "<h1>Pixel Tracker</h1>" +
        "<p>Habits as pixel-art quests.</p>" +
        "<p>A habit tracker that turns daily goals into a pixel-art adventure.</p>" +
        "<ul><li>TypeScript</li><li>Vite</li></ul>" +
        '<img src="../../exhibits/pixel-tracker/screenshot.png" alt="Screenshot of Pixel Tracker">' +
        '<p><a href="https://github.com/example/pixel-tracker">Source</a> ' +
        '<a href="https://pixel-tracker.example.com">Live site</a></p>' +
        "</article></main>",
    );
  });

  it("escapes every value that comes from the Exhibit", () => {
    const hostileText = `"><script>'&`;
    const page = renderExhibitPage(
      {
        ...pixelTracker,
        title: hostileText,
        tagline: hostileText,
        description: hostileText,
        tech: [hostileText],
        links: {
          repo: `https://a.example/${hostileText}`,
          live: `https://b.example/${hostileText}`,
        },
        media: { screenshot: `exhibits/${hostileText}.png` },
      },
      siteUrl,
    );
    expect(page).not.toContain("<script>");
    expect(page).not.toContain(hostileText);
    expect(page).toContain("<title>&quot;&gt;&lt;script&gt;&#39;&amp;</title>");
    expect(page).toContain(
      '<meta property="og:image" content="https://museum.example.com/portfolio/exhibits/&quot;&gt;&lt;script&gt;&#39;&amp;.png">',
    );
  });
});
