import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const [src, ...points] = process.argv.slice(2);
const data = readFileSync(src).toString("base64");
const type = src.endsWith(".png") ? "png" : "jpeg";
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<img id="i" src="data:image/${type};base64,${data}">`);
await page.waitForTimeout(200);
const result = await page.evaluate((pts) => {
  const img = document.getElementById("i");
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  return pts.map((p) => {
    const [x, y] = p.split(",").map(Number);
    const d = g.getImageData(x, y, 1, 1).data;
    return `${p} #${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  });
}, points);
console.log(result.join("\n"));
await browser.close();
