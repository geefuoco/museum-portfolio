export interface Exhibit {
  id: string;
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  links: { repo: string; live?: string };
  media: { screenshot: string; video?: string };
  painting: string;
  display: { room: string; name: string };
  embed?: string;
}

export type ExhibitsResult = { ok: true; exhibits: Exhibit[] } | { ok: false; errors: string[] };

export function parseExhibits(
  input: unknown,
  assetExists: (path: string) => boolean,
): ExhibitsResult {
  if (!Array.isArray(input)) {
    return { ok: false, errors: ["exhibits must be a list"] };
  }
  const errors: string[] = [];
  const seen = new Set<string>();
  input.forEach((entry, index) => {
    const position = index + 1;
    if (!isObject(entry)) {
      errors.push(`Exhibit #${position} must be an object`);
      return;
    }
    if (isSlug(entry.id) && seen.has(entry.id)) {
      errors.push(`Exhibit "${entry.id}" id is used by more than one Exhibit`);
    }
    if (isSlug(entry.id)) {
      seen.add(entry.id);
    }
    errors.push(...checkExhibit(entry, position, assetExists));
  });
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, exhibits: input as Exhibit[] };
}

function checkExhibit(
  fields: Record<string, unknown>,
  position: number,
  assetExists: (path: string) => boolean,
): string[] {
  const label = isSlug(fields.id) ? `Exhibit "${fields.id}"` : `Exhibit #${position}`;
  const errors: string[] = [];
  if (!isSlug(fields.id)) {
    errors.push(`${label} id must be a URL slug (lowercase letters, digits and hyphens)`);
  }
  for (const key of ["title", "tagline", "description"] as const) {
    if (!isNonBlankText(fields[key])) {
      errors.push(`${label} ${key} must be a non-empty string`);
    }
  }
  if (!isTechList(fields.tech)) {
    errors.push(`${label} tech must be a non-empty list of technology names`);
  }
  const links = isObject(fields.links) ? fields.links : {};
  if (!isHttpsUrl(links.repo)) {
    errors.push(`${label} links.repo must be an https URL`);
  }
  if (links.live !== undefined && !isHttpsUrl(links.live)) {
    errors.push(`${label} links.live must be an https URL`);
  }
  const media = isObject(fields.media) ? fields.media : {};
  errors.push(...checkAsset(label, "media.screenshot", media.screenshot, assetExists));
  if (media.video !== undefined) {
    errors.push(...checkAsset(label, "media.video", media.video, assetExists));
  }
  errors.push(...checkAsset(label, "painting", fields.painting, assetExists));
  if (!isDisplayAddress(fields.display)) {
    errors.push(`${label} display must name a room and a display`);
  }
  if (fields.embed !== undefined && !isHttpsUrl(fields.embed)) {
    errors.push(`${label} embed must be an https URL`);
  }
  errors.push(
    ...unsupportedFields(fields).map((key) => `${label} has an unsupported field: ${key}`),
  );
  return errors;
}

const allowedFields = [
  "id",
  "title",
  "tagline",
  "description",
  "tech",
  "links",
  "media",
  "painting",
  "display",
  "embed",
];
const allowedNestedFields = {
  links: ["repo", "live"],
  media: ["screenshot", "video"],
  display: ["room", "name"],
};

function unsupportedFields(fields: Record<string, unknown>): string[] {
  const nested = Object.entries(allowedNestedFields).flatMap(([parent, allowed]) => {
    const value = fields[parent];
    const keys = isObject(value) ? Object.keys(value) : [];
    return keys.filter((key) => !allowed.includes(key)).map((key) => `${parent}.${key}`);
  });
  return [...Object.keys(fields).filter((key) => !allowedFields.includes(key)), ...nested];
}

function checkAsset(
  label: string,
  field: string,
  value: unknown,
  assetExists: (path: string) => boolean,
): string[] {
  if (!isRelativeAssetPath(value)) {
    return [`${label} ${field} must be a relative asset path`];
  }
  if (!assetExists(value)) {
    return [`${label} ${field} file not found: ${value}`];
  }
  return [];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDisplayAddress(value: unknown): boolean {
  return isObject(value) && isNonBlankText(value.room) && isNonBlankText(value.name);
}

function isRelativeAssetPath(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    !value.startsWith("/") &&
    !value.split("/").includes("..")
  );
}

function isTechList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every(isNonBlankText);
}

function isHttpsUrl(value: unknown): value is string {
  return typeof value === "string" && /^https:\/\/[^\s/]+\S*$/.test(value);
}

function isSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function isNonBlankText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
