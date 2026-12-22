import { describe, expect, it } from "vitest";
import { parseProfile, renderFounder, renderProfile, renderWelcome } from "./profile";

const validProfile = {
  name: "Ada Lovelace",
  bio: "Writes engines for pixel-art worlds.",
  email: "ada@example.com",
};

describe("parseProfile", () => {
  it("accepts a profile with a name, bio and email", () => {
    expect(parseProfile(validProfile)).toEqual({ ok: true, profile: validProfile });
  });

  it("rejects a name that is missing or blank", () => {
    expect(parseProfile({ ...validProfile, name: undefined })).toEqual({
      ok: false,
      errors: ["name must be a non-empty string"],
    });
    expect(parseProfile({ ...validProfile, name: "   " })).toEqual({
      ok: false,
      errors: ["name must be a non-empty string"],
    });
  });

  it("rejects a bio that is missing or blank", () => {
    expect(parseProfile({ ...validProfile, bio: undefined })).toEqual({
      ok: false,
      errors: ["bio must be a non-empty string"],
    });
    expect(parseProfile({ ...validProfile, bio: "" })).toEqual({
      ok: false,
      errors: ["bio must be a non-empty string"],
    });
  });

  it("rejects an email that is missing or not an address", () => {
    expect(parseProfile({ ...validProfile, email: undefined })).toEqual({
      ok: false,
      errors: ["email must be an email address"],
    });
    expect(parseProfile({ ...validProfile, email: "ada.example.com" })).toEqual({
      ok: false,
      errors: ["email must be an email address"],
    });
    expect(parseProfile({ ...validProfile, email: "ada@example" })).toEqual({
      ok: false,
      errors: ["email must be an email address"],
    });
    expect(parseProfile({ ...validProfile, email: "ada @example.com" })).toEqual({
      ok: false,
      errors: ["email must be an email address"],
    });
  });

  it("rejects fields beyond name, bio and email", () => {
    expect(parseProfile({ ...validProfile, phone: "555-0100" })).toEqual({
      ok: false,
      errors: ["profile has an unsupported field: phone"],
    });
  });

  it("rejects input that is not an object", () => {
    expect(parseProfile("Ada")).toEqual({
      ok: false,
      errors: ["profile must be an object"],
    });
  });
});

describe("renderProfile", () => {
  it("renders the name, bio and a mailto link as escaped HTML", () => {
    expect(
      renderProfile({
        name: "Ada <b>Lovelace</b>",
        bio: "Engines & pixels.",
        email: "ada@example.com",
      }),
    ).toBe(
      '<h2>Ada &lt;b&gt;Lovelace&lt;/b&gt;</h2><p>Engines &amp; pixels.</p><p><a href="mailto:ada@example.com">ada@example.com</a></p>',
    );
  });
});

describe("renderFounder", () => {
  it("renders the bio and a mailto link as escaped HTML, leaving the name to the Plaque's heading", () => {
    const html = renderFounder({ ...validProfile, bio: "Engines & pixels." });
    expect(html).toContain("<p>Engines &amp; pixels.</p>");
    expect(html).toContain('<a href="mailto:ada@example.com">ada@example.com</a>');
    expect(html).not.toContain("Ada Lovelace");
  });
});

describe("renderWelcome", () => {
  it("introduces the author and leads to the Catalogue, relative to the site root", () => {
    const html = renderWelcome({ ...validProfile, name: "Ada <b>Lovelace</b>" }, "./");
    expect(html).toContain("<h1>Ada &lt;b&gt;Lovelace&lt;/b&gt;</h1>");
    expect(html).toContain("<p>Writes engines for pixel-art worlds.</p>");
    expect(html).toContain('<a href="mailto:ada@example.com">ada@example.com</a>');
    expect(html).toContain('href="./catalogue/">See the work in the Catalogue</a>');
  });
});
