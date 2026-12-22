import { escapeHtml } from "./html";

export interface Cornerstone {
  title: string;
  tagline: string;
  paragraphs: string[];
  repo: string;
}

export function renderCornerstone({ tagline, paragraphs, repo }: Cornerstone): string {
  return (
    `<article>` +
    `<div class="exhibit-label">` +
    `<p class="tagline">${escapeHtml(tagline)}</p>` +
    paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("") +
    `<p class="exhibit-links"><a href="${escapeHtml(repo)}">Source<span class="visually-hidden"> of this Museum</span></a></p>` +
    `</div>` +
    `</article>`
  );
}
