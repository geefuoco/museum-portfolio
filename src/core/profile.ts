export interface Profile {
  name: string;
  bio: string;
  email: string;
}

const allowedFields = ["name", "bio", "email"];

export type ProfileResult = { ok: true; profile: Profile } | { ok: false; errors: string[] };

export function parseProfile(input: unknown): ProfileResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: ["profile must be an object"] };
  }
  const fields = input as Record<string, unknown>;
  const errors: string[] = [];
  if (!isNonBlankText(fields.name)) {
    errors.push("name must be a non-empty string");
  }
  if (!isNonBlankText(fields.bio)) {
    errors.push("bio must be a non-empty string");
  }
  if (!isEmailAddress(fields.email)) {
    errors.push("email must be an email address");
  }
  for (const key of Object.keys(fields)) {
    if (!allowedFields.includes(key)) {
      errors.push(`profile has an unsupported field: ${key}`);
    }
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  const profile = input as Profile;
  return { ok: true, profile: { name: profile.name, bio: profile.bio, email: profile.email } };
}

function isNonBlankText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isEmailAddress(value: unknown): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function renderProfileHeader(profile: Profile): string {
  const email = escapeHtml(profile.email);
  return `<header><h2>${escapeHtml(profile.name)}</h2><p>${escapeHtml(profile.bio)}</p><p><a href="mailto:${email}">${email}</a></p></header>`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
