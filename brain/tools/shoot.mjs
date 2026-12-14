import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const [url, shotPath, comparePath, referencePath] = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});
await page.goto(url);
await page.locator("canvas#museum[data-ready='true']").waitFor();
const shot = await page.locator("canvas#museum").screenshot({ path: shotPath });

const reference = readFileSync(referencePath).toString("base64");
const compare = await browser.newPage({ viewport: { width: 2580, height: 730 } });
await compare.setContent(`<body style="margin:0;background:#f0f;display:flex;gap:20px">
  <img style="width:1280px;height:720px" src="data:image/jpeg;base64,${reference}">
  <img style="width:1280px;height:720px;image-rendering:pixelated" src="data:image/png;base64,${shot.toString("base64")}">
</body>`);
await compare.screenshot({ path: comparePath, fullPage: true });
await browser.close();
