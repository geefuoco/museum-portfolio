import { expect, it } from "vitest";
import type { Exhibit } from "./exhibit";
import { renderExhibitDetails } from "./exhibit-details";

const exhibit: Exhibit = {
  id: "cats-and-dogs",
  title: "Cats & Dogs",
  tagline: "A tiny pet game.",
  description: "Two pets share one garden.",
  tech: ["TypeScript"],
  links: { repo: "https://github.com/example/cats-and-dogs" },
  media: { screenshot: "exhibits/cats-and-dogs/screenshot.png" },
  painting: "exhibits/cats-and-dogs/painting.png",
  display: { room: "main-gallery", name: "north-wall" },
};

it("shows an Exhibit's video, which waits for the Visitor to play it", () => {
  const media = { ...exhibit.media, video: "exhibits/cats-and-dogs/loop.webm" };
  expect(renderExhibitDetails({ ...exhibit, media }, "../")).toContain(
    '<video src="../exhibits/cats-and-dogs/loop.webm" aria-label="Video of Cats &amp; Dogs" controls muted loop playsinline preload="none"></video>',
  );
});

it("leaves the video out when an Exhibit has none", () => {
  expect(renderExhibitDetails(exhibit, "../")).not.toContain("<video");
});
