import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { LAMPLIGHT_RAMPS } from "../../src/core/palette.ts";

const usage = `usage: node brain/tools/trace.mjs <name> <x> <y> <w> <h> --keep ramp,ramp [--drop ramp,ramp] [--source image] [--width native-px]
  x y w h: box in source image pixels (default source references/STYLE-REF.jpeg, 1344 wide).
  --keep: ramps the object is made of. --drop: ramps that mean background (pixels nearest to them become transparent).
  --width: native width of the result (default: w scaled by 640 / source width).
  --polygon "x,y x,y ...": outline of the object in result pixels; inside is always kept and matched to --keep ramps only, outside is dropped (use the preview to read coordinates).
  --tolerance: colour distance (Lab) under which a pixel connected to the box edge counts as background (default 22).
  Writes src/core/traced/<name>.ts (a pattern Shape) and brain/shots/trace-<name>.png (preview: source crop, traced, both 6x).`;

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};
const [name, ...box] = args.filter((arg, index) => !arg.startsWith("--") && !args[index - 1]?.startsWith("--"));
const [bx, by, bw, bh] = box.map(Number);
if (!name || [bx, by, bw, bh].some((value) => !Number.isFinite(value)) || !flag("keep")) {
  console.error(usage);
  process.exit(1);
}
const source = flag("source", "references/STYLE-REF.jpeg");
const keep = flag("keep").split(",");
const drop = (flag("drop", "") || "").split(",").filter(Boolean);
for (const ramp of [...keep, ...drop]) {
  if (!LAMPLIGHT_RAMPS[ramp]) {
    console.error(`unknown ramp ${ramp}; ramps: ${Object.keys(LAMPLIGHT_RAMPS).join(", ")}`);
    process.exit(1);
  }
}

const browser = await chromium.launch();
const page = await browser.newPage();
const sourceUrl = `data:image/${source.endsWith(".png") ? "png" : "jpeg"};base64,${readFileSync(source).toString("base64")}`;
const sampled = await page.evaluate(
  async ({ sourceUrl, bx, by, bw, bh, width }) => {
    const image = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.src = sourceUrl;
    });
    const outWidth = width ? Number(width) : Math.round((bw * 640) / image.naturalWidth);
    const outHeight = Math.round((bh * outWidth) / bw);
    const canvas = document.createElement("canvas");
    canvas.width = outWidth;
    canvas.height = outHeight;
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(image, bx, by, bw, bh, 0, 0, outWidth, outHeight);
    return { width: outWidth, height: outHeight, data: Array.from(context.getImageData(0, 0, outWidth, outHeight).data) };
  },
  { sourceUrl, bx, by, bw, bh, width: flag("width") },
);

const toLinear = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lab = ({ r, g, b }) => {
  const [R, G, B] = [r, g, b].map(toLinear);
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047);
  const y = f(R * 0.2126 + G * 0.7152 + B * 0.0722);
  const z = f((R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const candidates = [...keep, ...drop].flatMap((ramp) =>
  LAMPLIGHT_RAMPS[ramp].map((colour, shade) => ({ ramp, shade, colour, lab: lab(colour) })),
);
const nearest = (rgb) => {
  const target = lab(rgb);
  let best = candidates[0];
  let bestDistance = Infinity;
  for (const candidate of candidates) {
    const d = candidate.lab.reduce((sum, value, i) => sum + (value - target[i]) ** 2, 0);
    if (d < bestDistance) {
      bestDistance = d;
      best = candidate;
    }
  }
  return best;
};

const tolerance = Number(flag("tolerance", "22"));
const dropCandidates = candidates.filter((candidate) => drop.includes(candidate.ramp));
const pixelAt = (index) => ({
  r: sampled.data[index * 4],
  g: sampled.data[index * 4 + 1],
  b: sampled.data[index * 4 + 2],
});
const nearDrop = (index) => {
  const target = lab(pixelAt(index));
  return dropCandidates.some(
    (candidate) => Math.sqrt(candidate.lab.reduce((sum, value, i) => sum + (value - target[i]) ** 2, 0)) < tolerance,
  );
};
const background = new Uint8Array(sampled.width * sampled.height);
const queue = [];
for (let x = 0; x < sampled.width; x += 1) {
  queue.push(x, (sampled.height - 1) * sampled.width + x);
}
for (let y = 0; y < sampled.height; y += 1) {
  queue.push(y * sampled.width, y * sampled.width + sampled.width - 1);
}
while (queue.length > 0) {
  const index = queue.pop();
  if (background[index] || !nearDrop(index)) continue;
  background[index] = 1;
  const x = index % sampled.width;
  const y = Math.floor(index / sampled.width);
  if (x > 0) queue.push(index - 1);
  if (x < sampled.width - 1) queue.push(index + 1);
  if (y > 0) queue.push(index - sampled.width);
  if (y < sampled.height - 1) queue.push(index + sampled.width);
}
const kept = (x, y) =>
  x >= 0 && y >= 0 && x < sampled.width && y < sampled.height && !background[y * sampled.width + x];
for (let y = 0; y < sampled.height; y += 1) {
  for (let x = 0; x < sampled.width; x += 1) {
    const neighbours = [kept(x - 1, y), kept(x + 1, y), kept(x, y - 1), kept(x, y + 1)].filter(Boolean).length;
    if (neighbours <= 1) background[y * sampled.width + x] = 1;
  }
}

const polygonFlag = flag("polygon");
const polygon = polygonFlag ? polygonFlag.trim().split(/\s+/).map((pair) => pair.split(",").map(Number)) : null;
const insidePolygon = (px, py) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const keepCandidates = candidates.filter((candidate) => keep.includes(candidate.ramp));
const nearestKept = (rgb) => {
  const target = lab(rgb);
  return keepCandidates.reduce(
    (best, candidate) => {
      const d = candidate.lab.reduce((sum, value, i) => sum + (value - target[i]) ** 2, 0);
      return d < best.d ? { d, candidate } : best;
    },
    { d: Infinity, candidate: keepCandidates[0] },
  ).candidate;
};

const symbols = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=?@^~<>:;";
const legend = new Map();
const rows = [];
const traced = [];
for (let y = 0; y < sampled.height; y += 1) {
  let row = "";
  for (let x = 0; x < sampled.width; x += 1) {
    const i = (y * sampled.width + x) * 4;
    const rgb = { r: sampled.data[i], g: sampled.data[i + 1], b: sampled.data[i + 2] };
    const inShape = polygon ? insidePolygon(x + 0.5, y + 0.5) : null;
    const match = inShape ? nearestKept(rgb) : nearest(rgb);
    if (inShape === false || (inShape === null && (background[i / 4] || drop.includes(match.ramp)))) {
      row += ".";
      traced.push(null);
      continue;
    }
    const key = `${match.ramp}:${match.shade}`;
    if (!legend.has(key)) {
      if (legend.size >= symbols.length) {
        throw new Error("too many distinct materials for one pattern; narrow --keep");
      }
      legend.set(key, symbols[legend.size]);
    }
    row += legend.get(key);
    traced.push(match.colour);
  }
  rows.push(row);
}

const camel = name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const pascal = camel[0].toUpperCase() + camel.slice(1);
const legendLines = [...legend.entries()].map(([key, symbol]) => {
  const [ramp, shade] = key.split(":");
  return `  ${JSON.stringify(symbol)}: { ramp: "${ramp}", shade: ${shade} },`;
});
const ts = `import type { Material } from "../palette";
import type { Shape } from "../raster";

const LEGEND: Readonly<Record<string, Material>> = {
${legendLines.join("\n")}
};

const ROWS: readonly string[] = [
${rows.map((row) => `  ${JSON.stringify(row)},`).join("\n")}
];

export const TRACED_${camel.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase()}_SIZE = { width: ${sampled.width}, height: ${sampled.height} } as const;

export function traced${pascal}(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
`;
mkdirSync("src/core/traced", { recursive: true });
writeFileSync(`src/core/traced/${name}.ts`, ts);

const scale = 6;
const preview = await browser.newPage({ viewport: { width: sampled.width * scale * 2 + 30, height: sampled.height * scale + 20 } });
await preview.setContent(`<body style="margin:0;background:#f0f;display:flex;gap:10px;padding:10px">
<canvas id="a" width="${sampled.width}" height="${sampled.height}" style="width:${sampled.width * scale}px;image-rendering:pixelated"></canvas>
<canvas id="b" width="${sampled.width}" height="${sampled.height}" style="width:${sampled.width * scale}px;image-rendering:pixelated;background:#444"></canvas></body>`);
await preview.evaluate(
  ({ data, traced, width, height }) => {
    const a = document.getElementById("a").getContext("2d");
    a.putImageData(new ImageData(new Uint8ClampedArray(data), width, height), 0, 0);
    const b = document.getElementById("b").getContext("2d");
    const out = new Uint8ClampedArray(width * height * 4);
    traced.forEach((c, i) => {
      if (c) out.set([c.r, c.g, c.b, 255], i * 4);
    });
    b.putImageData(new ImageData(out, width, height), 0, 0);
  },
  { data: sampled.data, traced, width: sampled.width, height: sampled.height },
);
await preview.screenshot({ path: `brain/shots/trace-${name}.png` });
await browser.close();
console.log(`wrote src/core/traced/${name}.ts (${sampled.width}x${sampled.height}, ${legend.size} materials) and brain/shots/trace-${name}.png`);
