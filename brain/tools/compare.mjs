import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const [shotPath, referencePath] = process.argv.slice(2);

const regions = {
  frame: [0, 0, 640, 360],
  plaster: [70, 34, 190, 22],
  wainscot: [70, 76, 190, 14],
  openFloor: [150, 230, 110, 60],
  floorRight: [380, 290, 90, 40],
  void: [0, 345, 140, 15],
  shaftAir: [100, 62, 20, 34],
  shaftFloor: [196, 100, 36, 30],
};

const browser = await chromium.launch();
const page = await browser.newPage();
const toUrl = (path) =>
  `data:image/${path.endsWith(".png") ? "png" : "jpeg"};base64,${readFileSync(path).toString("base64")}`;
const result = await page.evaluate(
  async ({ shot, reference, regions }) => {
    const load = (src) =>
      new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.src = src;
      });
    const pixels = async (src) => {
      const image = await load(src);
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 360;
      const context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, 640, 360);
      return context.getImageData(0, 0, 640, 360).data;
    };
    const ours = await pixels(shot);
    const theirs = await pixels(reference);
    const hsl = (r, g, b) => {
      const max = Math.max(r, g, b) / 255;
      const min = Math.min(r, g, b) / 255;
      const l = (max + min) / 2;
      const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
      return { l, s };
    };
    const stats = (data, [x0, y0, w, h]) => {
      let r = 0,
        g = 0,
        b = 0,
        l = 0,
        s = 0,
        l2 = 0,
        n = 0,
        edge = 0;
      for (let y = y0; y < y0 + h; y += 1) {
        for (let x = x0; x < x0 + w; x += 1) {
          const i = (y * 640 + x) * 4;
          const c = hsl(data[i], data[i + 1], data[i + 2]);
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          l += c.l;
          s += c.s;
          l2 += c.l * c.l;
          n += 1;
          if (x + 1 < 640) {
            const j = i + 4;
            edge +=
              (Math.abs(data[i] - data[j]) +
                Math.abs(data[i + 1] - data[j + 1]) +
                Math.abs(data[i + 2] - data[j + 2])) /
              3;
          }
        }
      }
      const meanL = l / n;
      return {
        rgb: [r / n, g / n, b / n].map(Math.round),
        lightness: +meanL.toFixed(3),
        saturation: +(s / n).toFixed(3),
        contrast: +Math.sqrt(Math.max(0, l2 / n - meanL * meanL)).toFixed(3),
        busyness: +(edge / n).toFixed(1),
      };
    };
    const out = {};
    for (const [name, box] of Object.entries(regions)) {
      out[name] = { ours: stats(ours, box), ref: stats(theirs, box) };
    }
    let grid = 0;
    for (let gy = 0; gy < 18; gy += 1) {
      for (let gx = 0; gx < 32; gx += 1) {
        const a = stats(ours, [gx * 20, gy * 20, 20, 20]).rgb;
        const b = stats(theirs, [gx * 20, gy * 20, 20, 20]).rgb;
        grid += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
      }
    }
    out.coarseDifference = Math.round(grid / (32 * 18 * 3));
    return out;
  },
  { shot: toUrl(shotPath), reference: toUrl(referencePath), regions },
);
await browser.close();

console.log(
  "region       | ours rgb       ref rgb        | L ours/ref  | S ours/ref  | contrast ours/ref | busyness ours/ref",
);
for (const [name, value] of Object.entries(result)) {
  if (name === "coarseDifference") continue;
  const { ours, ref } = value;
  console.log(
    `${name.padEnd(12)} | ${String(ours.rgb).padEnd(14)} ${String(ref.rgb).padEnd(14)} | ${ours.lightness}/${ref.lightness} | ${ours.saturation}/${ref.saturation} | ${ours.contrast}/${ref.contrast} | ${ours.busyness}/${ref.busyness}`,
  );
}
console.log(
  `coarse difference (mean abs per channel, 20px cells, lower is closer): ${result.coarseDifference}`,
);
