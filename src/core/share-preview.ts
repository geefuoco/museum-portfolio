import { escapeHtml } from "./html";
import type { Profile } from "./profile";

export interface SharePreview {
  title: string;
  description: string;
  image: string;
  url: string;
}

export function museumPreview({ name, bio }: Profile, siteUrl: string): SharePreview {
  return {
    title: `${name} - The Lamplight Museum`,
    description: `${bio} Walk around a pixel-art Museum where each project is an Exhibit.`,
    image: `${siteUrl}museum.png`,
    url: siteUrl,
  };
}

export function cataloguePreview({ name }: Profile, siteUrl: string): SharePreview {
  return {
    title: `${name} - Catalogue`,
    description: `Every Exhibit by ${name}, with links to the live products and their source.`,
    image: `${siteUrl}museum.png`,
    url: `${siteUrl}catalogue/`,
  };
}

export function renderSharePreview(preview: SharePreview): string {
  const title = escapeHtml(preview.title);
  const description = escapeHtml(preview.description);
  const image = escapeHtml(preview.image);
  const url = escapeHtml(preview.url);
  return `<title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${url}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${image}">
    <meta property="og:url" content="${url}">
    <meta name="twitter:card" content="summary_large_image">`;
}
