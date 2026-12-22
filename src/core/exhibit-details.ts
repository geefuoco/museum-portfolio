import type { Exhibit } from "./exhibit";
import { escapeHtml } from "./html";

export function renderExhibitDetails(exhibit: Exhibit, siteRoot: string): string {
  const tech = exhibit.tech.map((name) => `<li>${escapeHtml(name)}</li>`).join("");
  const live = exhibit.links.live
    ? ` <a href="${escapeHtml(exhibit.links.live)}">Live site</a>`
    : "";
  return (
    `<p>${escapeHtml(exhibit.tagline)}</p>` +
    `<p>${escapeHtml(exhibit.description)}</p>` +
    `<ul>${tech}</ul>` +
    `<img src="${siteRoot}${escapeHtml(exhibit.media.screenshot)}" alt="Screenshot of ${escapeHtml(exhibit.title)}">` +
    `<p><a href="${escapeHtml(exhibit.links.repo)}">Source</a>${live}</p>`
  );
}
