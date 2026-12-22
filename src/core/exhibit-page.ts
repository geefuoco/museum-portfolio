import type { Exhibit } from "./exhibit";
import { renderExhibitDetails } from "./exhibit-details";
import { escapeHtml } from "./html";

export function exhibitPagePath(id: string): string {
  return `exhibit/${id}/`;
}

export function renderExhibitPage(exhibit: Exhibit, siteUrl: string): string {
  const siteRoot = "../../";
  const title = escapeHtml(exhibit.title);
  const description = escapeHtml(exhibit.description);
  const image = escapeHtml(`${siteUrl}${exhibit.media.screenshot}`);
  const url = escapeHtml(`${siteUrl}${exhibitPagePath(exhibit.id)}`);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${image}">
    <meta property="og:url" content="${url}">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="${siteRoot}favicon.svg" type="image/svg+xml">
  </head>
  <body>
    <main><p><a href="${siteRoot}">Back to the Catalogue</a></p><article><h1>${title}</h1>${renderExhibitDetails(exhibit, siteRoot)}</article></main>
  </body>
</html>
`;
}
