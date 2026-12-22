import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { renderCatalogue } from "./src/core/catalogue";
import { parseExhibits } from "./src/core/exhibit";
import { parseProfile, renderProfileHeader } from "./src/core/profile";
import { mainGallery } from "./src/main-gallery";

const profilePath = fileURLToPath(new URL("./data/profile.json", import.meta.url));
const exhibitsPath = fileURLToPath(new URL("./data/exhibits.json", import.meta.url));
const publicDir = fileURLToPath(new URL("./public", import.meta.url));
const catalogueEntry = fileURLToPath(new URL("./index.html", import.meta.url));
const museumEntry = fileURLToPath(new URL("./museum/index.html", import.meta.url));

function isCataloguePage(path: string): boolean {
  return path === "/index.html";
}

function isFile(path: string): boolean {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function catalogueHeader(): Plugin {
  return {
    name: "catalogue-header",
    transformIndexHtml(html, { path }) {
      if (!isCataloguePage(path)) {
        return html;
      }
      const result = parseProfile(JSON.parse(readFileSync(profilePath, "utf8")));
      if (!result.ok) {
        throw new Error(`Invalid profile in data/profile.json:\n${result.errors.join("\n")}`);
      }
      const mainTag = "<main>";
      if (!html.includes(mainTag)) {
        throw new Error(`index.html must contain ${mainTag} to receive the Catalogue header`);
      }
      return html.replace(mainTag, () => `${renderProfileHeader(result.profile)}\n    ${mainTag}`);
    },
  };
}

function catalogueListing(): Plugin {
  return {
    name: "catalogue-listing",
    transformIndexHtml(html, { path }) {
      if (!isCataloguePage(path)) {
        return html;
      }
      const result = parseExhibits(JSON.parse(readFileSync(exhibitsPath, "utf8")), (path) =>
        isFile(join(publicDir, path)),
      );
      if (!result.ok) {
        throw new Error(`Invalid exhibits in data/exhibits.json:\n${result.errors.join("\n")}`);
      }
      const mainEnd = "</main>";
      if (!html.includes(mainEnd)) {
        throw new Error(`index.html must contain ${mainEnd} to receive the Catalogue listing`);
      }
      return html.replace(mainEnd, () => `${renderCatalogue(result.exhibits)}\n    ${mainEnd}`);
    },
  };
}

function roomLayouts(): Plugin {
  return {
    name: "room-layouts",
    buildStart() {
      if (!mainGallery.ok) {
        throw new Error(
          `Invalid Room Layout in data/room-layouts/main-gallery.json:\n${mainGallery.errors.join("\n")}`,
        );
      }
    },
  };
}

export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    rolldownOptions: {
      input: { catalogue: catalogueEntry, museum: museumEntry },
    },
  },
  plugins: [catalogueHeader(), catalogueListing(), roomLayouts()],
});
