import type { Exhibit } from "./exhibit";
import { renderExhibitArticle } from "./exhibit-article";
import { escapeHtml } from "./html";
import { renderSiteFooter } from "./site-footer";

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
    <link rel="stylesheet" href="/src/styles/guidebook.css">
  </head>
  <body>
    <header class="way-back"><p><a href="${siteRoot}">Back to the Catalogue</a></p></header>
    <main>${renderExhibitArticle(exhibit, siteRoot, `<h1>${title}</h1>`)}</main>
    ${renderSiteFooter()}
    <script type="module" src="/src/exhibit-video.ts"></script>
    <script type="module" src="/src/deep-link.ts"></script>
  </body>
</html>
`;
}
