import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { renderCatalogue } from "./src/core/catalogue";
import { parseExhibits, type Exhibit } from "./src/core/exhibit";
import { exhibitPagePath, renderExhibitPage } from "./src/core/exhibit-page";
import { resolveDisplays } from "./src/core/placement";
import { parseProfile, renderProfileHeader } from "./src/core/profile";
import type { Room } from "./src/core/room";
import { mainGallery } from "./src/main-gallery";

const siteUrl = "https://geefuoco.github.io/museum-portfolio/";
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

function readRooms(): Room[] {
  if (!mainGallery.ok) {
    throw new Error(
      `Invalid Room Layout in data/room-layouts/main-gallery.json:\n${mainGallery.errors.join("\n")}`,
    );
  }
  return [mainGallery.room];
}

function readExhibits(): Exhibit[] {
  const result = parseExhibits(JSON.parse(readFileSync(exhibitsPath, "utf8")), (path) =>
    isFile(join(publicDir, path)),
  );
  if (!result.ok) {
    throw new Error(`Invalid exhibits in data/exhibits.json:\n${result.errors.join("\n")}`);
  }
  const placement = resolveDisplays(result.exhibits, readRooms());
  if (!placement.ok) {
    throw new Error(`Invalid placement in data/exhibits.json:\n${placement.errors.join("\n")}`);
  }
  return result.exhibits;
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
      const mainEnd = "</main>";
      if (!html.includes(mainEnd)) {
        throw new Error(`index.html must contain ${mainEnd} to receive the Catalogue listing`);
      }
      return html.replace(mainEnd, () => `${renderCatalogue(readExhibits())}\n    ${mainEnd}`);
    },
  };
}

function exhibitPages(): Plugin {
  return {
    name: "exhibit-pages",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.replace(/[?#].*$/, "").replace(/index\.html$/, "");
        const exhibit = path?.startsWith("/exhibit/")
          ? readExhibits().find(({ id }) => path === `/${exhibitPagePath(id)}`)
          : undefined;
        if (!exhibit) {
          next();
          return;
        }
        response.setHeader("Content-Type", "text/html");
        response.end(renderExhibitPage(exhibit, siteUrl));
      });
    },
    generateBundle() {
      for (const exhibit of readExhibits()) {
        this.emitFile({
          type: "asset",
          fileName: `${exhibitPagePath(exhibit.id)}index.html`,
          source: renderExhibitPage(exhibit, siteUrl),
        });
      }
    },
  };
}

function roomLayouts(): Plugin {
  return {
    name: "room-layouts",
    buildStart() {
      readRooms();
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
  plugins: [catalogueHeader(), catalogueListing(), exhibitPages(), roomLayouts()],
});
