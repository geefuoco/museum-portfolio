import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { parseProfile, renderProfileHeader } from "./src/core/profile";

const profilePath = fileURLToPath(new URL("./data/profile.json", import.meta.url));

function catalogueHeader(): Plugin {
  return {
    name: "catalogue-header",
    transformIndexHtml(html) {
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

export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
  },
  plugins: [catalogueHeader()],
});
