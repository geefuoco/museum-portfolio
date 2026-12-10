import { escapeHtml } from "./html";
import type { Exhibit } from "./exhibit";

export function renderCatalogue(exhibits: Exhibit[]): string {
  const items = exhibits.map(renderExhibit).join("");
  return `<section><h2>Exhibits</h2><ol>${items}</ol></section>`;
}

function renderExhibit(exhibit: Exhibit): string {
  const title = escapeHtml(exhibit.title);
  const tech = exhibit.tech.map((name) => `<li>${escapeHtml(name)}</li>`).join("");
  const live = exhibit.links.live
    ? ` <a href="${escapeHtml(exhibit.links.live)}">Live site</a>`
    : "";
  return (
    `<li><article>` +
    `<h3>${title}</h3>` +
    `<p>${escapeHtml(exhibit.tagline)}</p>` +
    `<p>${escapeHtml(exhibit.description)}</p>` +
    `<ul>${tech}</ul>` +
    `<img src="./${escapeHtml(exhibit.media.screenshot)}" alt="Screenshot of ${title}">` +
    `<p><a href="${escapeHtml(exhibit.links.repo)}">Source</a>${live}</p>` +
    `</article></li>`
  );
}
