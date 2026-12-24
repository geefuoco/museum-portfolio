import { readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { renderCatalogue } from "./src/core/catalogue";
import { cutOffRooms } from "./src/core/construction";
import { parseExhibits, type Exhibit } from "./src/core/exhibit";
import { exhibitPagePath, renderExhibitPage } from "./src/core/exhibit-page";
import { renderMuseum } from "./src/core/museum-markup";
import { checkPainting } from "./src/core/painting";
import {
  cataloguePreview,
  museumPreview,
  renderSharePreview,
  type SharePreview,
} from "./src/core/share-preview";
import { renderSiteFooter } from "./src/core/site-footer";
import { parseProfile, type Profile, renderProfile, renderWelcome } from "./src/core/profile";
import { resolveDisplays } from "./src/core/placement";
import { loadMuseum, type MuseumRoom } from "./src/core/museum";
import { findArtErrors } from "./src/render/art-files";
import { roomLayouts } from "./src/room-layouts";

const siteUrl = "https://geefuoco.github.io/museum-portfolio/";
const root = fileURLToPath(new URL(".", import.meta.url));
const contentDir = join(root, process.env.SITE_CONTENT ?? "");
const profilePath = join(contentDir, "data/profile.json");
const exhibitsPath = join(contentDir, "data/exhibits.json");
const roomsPath = join(contentDir, "data/rooms.json");
const publicDir = join(contentDir, "public");
const museumPage = "/index.html";
const cataloguePage = "/catalogue/index.html";
const formerMuseumPage = "/museum/index.html";

function isFile(path: string): boolean {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function readRooms(): MuseumRoom[] {
  const museum = loadMuseum(JSON.parse(readFileSync(roomsPath, "utf8")), roomLayouts);
  if (!museum.ok) {
    throw new Error(
      `Invalid Rooms in ${relative(root, roomsPath)} or data/room-layouts:\n${museum.errors.join("\n")}`,
    );
  }
  return museum.rooms;
}

function readExhibits(): Exhibit[] {
  const result = parseExhibits(JSON.parse(readFileSync(exhibitsPath, "utf8")), (path) =>
    isFile(join(publicDir, path)),
  );
  if (!result.ok) {
    throw new Error(
      `Invalid exhibits in ${relative(root, exhibitsPath)}:\n${result.errors.join("\n")}`,
    );
  }
  const paintingErrors = result.exhibits.flatMap(({ id, painting }) =>
    checkPainting(id, readFileSync(join(publicDir, painting))),
  );
  if (paintingErrors.length > 0) {
    throw new Error(
      `Invalid paintings in ${relative(root, exhibitsPath)}:\n${paintingErrors.join("\n")}`,
    );
  }
  const museumRooms = readRooms();
  const placement = resolveDisplays(result.exhibits, museumRooms);
  const placementErrors = placement.ok
    ? cutOffRooms(museumRooms, placement.displays)
    : placement.errors;
  if (placementErrors.length > 0) {
    throw new Error(
      `Invalid placement in ${relative(root, exhibitsPath)}:\n${placementErrors.join("\n")}`,
    );
  }
  return result.exhibits;
}

function readProfile(): Profile {
  const result = parseProfile(JSON.parse(readFileSync(profilePath, "utf8")));
  if (!result.ok) {
    throw new Error(
      `Invalid profile in ${relative(root, profilePath)}:\n${result.errors.join("\n")}`,
    );
  }
  return result.profile;
}

function insertBefore(endTag: string, content: string, html: string, page: string): string {
  if (!html.includes(endTag)) {
    throw new Error(`${page} must contain ${endTag} to receive its content`);
  }
  return html.replace(endTag, () => `${content}${endTag}`);
}

function sharePreviews(): Plugin {
  const previews = new Map<string, (profile: Profile, siteUrl: string) => SharePreview>([
    [museumPage, museumPreview],
    [formerMuseumPage, museumPreview],
    [cataloguePage, cataloguePreview],
  ]);
  return {
    name: "share-previews",
    transformIndexHtml(html, { path }) {
      const preview = previews.get(path);
      if (!preview) {
        return html;
      }
      const tags = renderSharePreview(preview(readProfile(), siteUrl));
      return insertBefore("</head>", `${tags}\n  `, html, path);
    },
  };
}

function catalogueContent(): Plugin {
  return {
    name: "catalogue-content",
    transformIndexHtml(html, { path }) {
      if (path !== cataloguePage) {
        return html;
      }
      const header = `${renderProfile(readProfile())}\n    `;
      const listing = `${renderCatalogue(readExhibits())}\n    `;
      const footer = `${renderSiteFooter()}\n  `;
      return [
        ["</header>", header],
        ["</main>", listing],
        ["</body>", footer],
      ].reduce((page, [endTag, content]) => insertBefore(endTag, content, page, path), html);
    },
  };
}

function museumMarkup(): Plugin {
  return {
    name: "museum-markup",
    transformIndexHtml(html, { path }) {
      if (path !== museumPage) {
        return html;
      }
      const siteRoot = "./";
      const content = `${renderMuseum(siteRoot)}\n${renderWelcome(readProfile(), siteRoot)}\n`;
      return insertBefore("</body>", content, html, path);
    },
  };
}

function exhibitPages(): Plugin {
  const pageFile = (exhibit: Exhibit) => join(root, exhibitPagePath(exhibit.id), "index.html");
  const pagesDir = join(root, "exhibit/");
  const findExhibit = (file: string) =>
    file.startsWith(pagesDir) ? readExhibits().find((it) => pageFile(it) === file) : undefined;
  return {
    name: "exhibit-pages",
    config: () => ({
      build: {
        rolldownOptions: {
          input: Object.fromEntries(readExhibits().map((it) => [`exhibit-${it.id}`, pageFile(it)])),
        },
      },
    }),
    resolveId: (id) => (findExhibit(id) ? id : undefined),
    load(id) {
      const exhibit = findExhibit(id);
      return exhibit && renderExhibitPage(exhibit, siteUrl);
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const path = request.url?.replace(/[?#].*$/, "").replace(/\/$/, "/index.html") ?? "";
        const exhibit = findExhibit(join(root, path));
        if (!exhibit) {
          next();
          return;
        }
        const page = await server.transformIndexHtml(path, renderExhibitPage(exhibit, siteUrl));
        response.setHeader("Content-Type", "text/html");
        response.end(page);
      });
    },
  };
}

function rooms(): Plugin {
  return {
    name: "rooms",
    buildStart() {
      readRooms();
    },
  };
}

function artManifest(): Plugin {
  return {
    name: "art-manifest",
    transformIndexHtml(html, { path }) {
      if (path !== museumPage) {
        return html;
      }
      const errors = findArtErrors(readRooms());
      if (errors.length > 0) {
        throw new Error(`Invalid Museum art in src/render/art.ts:\n${errors.join("\n")}`);
      }
      return html;
    },
  };
}

export default defineConfig({
  base: "./",
  publicDir,
  resolve: { alias: { "#content": join(contentDir, "data") } },
  build: {
    outDir: "dist",
    rolldownOptions: {
      input: {
        museum: join(root, museumPage),
        catalogue: join(root, cataloguePage),
        "former-museum": join(root, formerMuseumPage),
      },
    },
  },
  plugins: [
    sharePreviews(),
    catalogueContent(),
    museumMarkup(),
    exhibitPages(),
    rooms(),
    artManifest(),
  ],
});
