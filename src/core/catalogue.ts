import type { Exhibit } from "./exhibit";
import { renderExhibitDetails } from "./exhibit-details";
import { exhibitPagePath } from "./exhibit-page";
import { escapeHtml } from "./html";

export function renderCatalogue(exhibits: Exhibit[]): string {
  const items = exhibits.map(renderExhibit).join("");
  return `<section><h2>Exhibits</h2><ol>${items}</ol></section>`;
}

function renderExhibit(exhibit: Exhibit): string {
  const siteRoot = "./";
  return (
    `<li><article>` +
    `<h3><a href="${siteRoot}${exhibitPagePath(exhibit.id)}">${escapeHtml(exhibit.title)}</a></h3>` +
    renderExhibitDetails(exhibit, siteRoot) +
    `</article></li>`
  );
}
