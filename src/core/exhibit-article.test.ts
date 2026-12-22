import { describe, expect, it } from "vitest";
import type { Exhibit } from "./exhibit";
import { renderExhibitArticle } from "./exhibit-article";

const soundBoard: Exhibit = {
  id: "sound-board",
  title: "Sound Board",
  tagline: "A step sequencer in the browser.",
  description: "A grid-based drum machine with shareable patterns.",
  tech: ["JavaScript"],
  links: { repo: "https://github.com/example/sound-board" },
  media: { screenshot: "exhibits/sound-board/screenshot.png" },
  painting: "exhibits/sound-board/painting.png",
  display: { room: "main-gallery", name: "east-wall" },
};

describe("renderExhibitArticle", () => {
  it("offers a video without a src, and a plain link to it for Visitors without JavaScript", () => {
    const withVideo: Exhibit = {
      ...soundBoard,
      media: { ...soundBoard.media, video: "exhibits/sound-board/loop.webm" },
    };
    expect(renderExhibitArticle(withVideo, "../../", "<h1>Sound Board</h1>")).toContain(
      '<video data-src="../../exhibits/sound-board/loop.webm" aria-label="Video of Sound Board" muted loop playsinline controls hidden></video>' +
        '<noscript><p><a href="../../exhibits/sound-board/loop.webm">Watch the video of Sound Board</a></p></noscript>',
    );
  });

  it("shows no video when the Exhibit has none", () => {
    expect(renderExhibitArticle(soundBoard, "./", "<h3>Sound Board</h3>")).not.toContain("video");
  });

  it("escapes the title and path of a video", () => {
    const hostile: Exhibit = {
      ...soundBoard,
      title: '"><b>',
      media: { ...soundBoard.media, video: 'exhibits/"><b>.webm' },
    };
    const article = renderExhibitArticle(hostile, "./", "");
    expect(article).not.toContain('"><b>');
    expect(article).toContain('data-src="./exhibits/&quot;&gt;&lt;b&gt;.webm"');
  });
});
