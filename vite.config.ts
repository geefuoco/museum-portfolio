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
      return html.replace("<main>", `${renderProfileHeader(result.profile)}\n    <main>`);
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
