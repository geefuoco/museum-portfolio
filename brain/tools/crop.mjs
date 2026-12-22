import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const [src, out, x, y, w, h, scale] = process.argv.slice(2);
const data = readFileSync(src).toString("base64");
const type = src.endsWith(".png") ? "png" : "jpeg";
const s = Number(scale);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(w) * s, height: Number(h) * s } });
await page.setContent(`<body style="margin:0;overflow:hidden"><div style="width:${w * s}px;height:${h * s}px;overflow:hidden;position:relative">
<img style="position:absolute;left:${-x}px;top:${-y}px;transform-origin:0 0;image-rendering:pixelated;zoom:${s}" src="data:image/${type};base64,${data}"></div></body>`);
await page.waitForTimeout(200);
await page.screenshot({ path: out });
await browser.close();
