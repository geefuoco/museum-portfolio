import type { Exhibit } from "./exhibit";
import { renderExhibitArticle } from "./exhibit-article";
import { exhibitPagePath } from "./exhibit-page";
import { escapeHtml } from "./html";

export function renderCatalogue(exhibits: Exhibit[]): string {
  const items = exhibits.map(renderExhibit).join("");
  return `<section><h2>Exhibits</h2><ol class="exhibits" role="list">${items}</ol></section>`;
}

function renderExhibit(exhibit: Exhibit): string {
  const siteRoot = "../";
  const heading = `<h3><a href="${siteRoot}${exhibitPagePath(exhibit.id)}">${escapeHtml(exhibit.title)}</a></h3>`;
  return `<li>${renderExhibitArticle(exhibit, siteRoot, heading)}</li>`;
}
