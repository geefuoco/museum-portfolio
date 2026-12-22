import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  use: {
    baseURL: "http://localhost:4173/",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "npm run build && npm run preview -- --port 4173 --strictPort",
      url: "http://localhost:4173/",
      reuseExistingServer: !process.env.CI,
    },
    {
      command:
        "npx vite build --outDir node_modules/.fixture-site && SITE_CONTENT=e2e/one-display-site npx vite build --outDir node_modules/.fixture-site/one-display && npx vite preview node_modules --outDir .fixture-site --port 4174 --strictPort",
      env: { SITE_CONTENT: "e2e/fixture-site" },
      url: "http://localhost:4174/",
      reuseExistingServer: !process.env.CI,
    },
  ],
});
