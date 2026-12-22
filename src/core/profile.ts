import { escapeHtml } from "./html";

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

export function renderProfile(profile: Profile): string {
  return `<h2>${escapeHtml(profile.name)}</h2>${renderBioAndEmail(profile)}`;
}

export function renderFounder(profile: Profile): string {
  return `<article><div class="exhibit-label">${renderBioAndEmail(profile)}</div></article>`;
}

export function renderWelcome(profile: Profile, siteRoot: string): string {
  return `<aside class="welcome" aria-label="About the author">
  <h1>${escapeHtml(profile.name)}</h1>
  ${renderBioAndEmail(profile)}
  <p class="touch-note">Walking the Museum needs a keyboard. Tap an Exhibit to read about it.</p>
  <p class="closed-note">The Museum could not open in this browser.<noscript> It needs JavaScript.</noscript></p>
  <p><a class="enter" href="${siteRoot}catalogue/">See the work in the Catalogue</a></p>
</aside>`;
}

function renderBioAndEmail(profile: Profile): string {
  const email = escapeHtml(profile.email);
  return `<p>${escapeHtml(profile.bio)}</p><p><a href="mailto:${email}">${email}</a></p>`;
}
