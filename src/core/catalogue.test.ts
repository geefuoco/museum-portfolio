import { describe, expect, it } from "vitest";
import type { Exhibit } from "./exhibit";
import { renderCatalogue } from "./catalogue";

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

describe("renderCatalogue", () => {
  it("lists one Exhibit with its title, tagline, description, tech, screenshot, repo and live links", () => {
    expect(renderCatalogue([pixelTracker])).toBe(
      "<section><h2>Exhibits</h2><ol><li><article>" +
        '<h3><a href="./exhibit/pixel-tracker/">Pixel Tracker</a></h3>' +
        "<p>Habits as pixel-art quests.</p>" +
        "<p>A habit tracker that turns daily goals into a pixel-art adventure.</p>" +
        "<ul><li>TypeScript</li><li>Vite</li></ul>" +
        '<img src="./exhibits/pixel-tracker/screenshot.png" alt="Screenshot of Pixel Tracker">' +
        '<p><a href="https://github.com/example/pixel-tracker">Source</a> ' +
        '<a href="https://pixel-tracker.example.com">Live site</a></p>' +
        "</article></li></ol></section>",
    );
  });

  it("omits the live link when the Exhibit has none", () => {
    const withoutLive: Exhibit = {
      ...pixelTracker,
      links: { repo: "https://github.com/example/pixel-tracker" },
    };
    expect(renderCatalogue([withoutLive])).toContain(
      '<p><a href="https://github.com/example/pixel-tracker">Source</a></p>',
    );
    expect(renderCatalogue([withoutLive])).not.toContain("Live site");
  });

  it("escapes text and attribute values as HTML", () => {
    const hostile: Exhibit = {
      ...pixelTracker,
      title: "Tracker <script>\"x\" & 'y'</script>",
      tech: ["<b>Vite</b>"],
    };
    expect(renderCatalogue([hostile])).toBe(
      "<section><h2>Exhibits</h2><ol><li><article>" +
        '<h3><a href="./exhibit/pixel-tracker/">Tracker &lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;</a></h3>' +
        "<p>Habits as pixel-art quests.</p>" +
        "<p>A habit tracker that turns daily goals into a pixel-art adventure.</p>" +
        "<ul><li>&lt;b&gt;Vite&lt;/b&gt;</li></ul>" +
        '<img src="./exhibits/pixel-tracker/screenshot.png" alt="Screenshot of Tracker &lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;">' +
        '<p><a href="https://github.com/example/pixel-tracker">Source</a> ' +
        '<a href="https://pixel-tracker.example.com">Live site</a></p>' +
        "</article></li></ol></section>",
    );
  });
});
