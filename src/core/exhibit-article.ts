import type { Exhibit } from "./exhibit";
import { escapeHtml } from "./html";

export function renderExhibitArticle(exhibit: Exhibit, siteRoot: string, heading: string): string {
  const title = escapeHtml(exhibit.title);
  const tech = exhibit.tech.map((name) => `<li>${escapeHtml(name)}</li>`).join("");
  const ofExhibit = `<span class="visually-hidden"> of ${title}</span>`;
  const live = exhibit.links.live
    ? ` <a href="${escapeHtml(exhibit.links.live)}">Live site${ofExhibit}</a>`
    : "";
  const video = exhibit.media.video
    ? renderVideo(title, `${siteRoot}${escapeHtml(exhibit.media.video)}`)
    : "";
  return (
    `<article>` +
    `<div class="exhibit-label">` +
    heading +
    `<p class="tagline">${escapeHtml(exhibit.tagline)}</p>` +
    `<p>${escapeHtml(exhibit.description)}</p>` +
    `<ul class="tech" role="list">${tech}</ul>` +
    `<p class="exhibit-links"><a href="${escapeHtml(exhibit.links.repo)}">Source${ofExhibit}</a>${live}</p>` +
    `</div>` +
    `<div class="exhibit-media">` +
    `<img src="${siteRoot}${escapeHtml(exhibit.media.screenshot)}" alt="Screenshot of ${title}">` +
    video +
    `</div>` +
    `</article>`
  );
}

function renderVideo(title: string, source: string): string {
  return (
    `<video data-src="${source}" aria-label="Video of ${title}" muted loop playsinline controls hidden></video>` +
    `<noscript><p><a href="${source}">Watch the video of ${title}</a></p></noscript>`
  );
}
