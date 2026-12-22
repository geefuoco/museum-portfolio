import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { LAMPLIGHT_RAMPS } from "../../src/core/palette.ts";
import { writeRgbPng } from "./png.mjs";

const usage = `usage: node brain/tools/pixelize.mjs <name> <image> --keep ramp,ramp [options]
  Turns a "fake" pixel-art image (an AI render or STYLE-REF, where one art pixel is several image pixels, softened)
  into true pixel art: finds the art-pixel grid, takes one colour per cell by majority vote, reduces to a small
  palette, drops the background and snaps each palette colour to the nearest shade of the --keep ramps.
  --box x,y,w,h: crop of <image> to use (default: whole image).
  --cell n: art-pixel size in image pixels (default: detected; fractional allowed). --offset x,y: grid offset.
  --min-cell n: smallest art-pixel size the detector tries (default 4; STYLE-REF needs --cell 2.1).
  --colours k: palette size before snapping (default 16).
  --bg auto|#rrggbb|none: background colour to drop (default auto: the colour of the crop's border).
  --bg-tolerance n: Lab distance under which a cell counts as background (default 18).
  --outline ramp:shade: every kept cell that touches background becomes this material.
  Writes src/core/traced/<name>.ts (a pattern Shape) and brain/shots/pixelize-<name>.png (source crop, palette cells,
  ramp-snapped cells, at the same size), and prints the grid it used.`;

const args = process.argv.slice(2);
const flags = new Map();
const positional = [];
for (let index = 0; index < args.length; index += 1) {
  if (args[index].startsWith("--")) {
    flags.set(args[index].slice(2), args[index + 1]);
    index += 1;
  } else {
    positional.push(args[index]);
  }
}
const fail = (message) => {
  console.error(message);
  console.error(usage);
  process.exit(1);
};
const [name, source] = positional;
if (!name || !source || !flags.has("keep")) fail("missing name, image or --keep");
const keep = flags.get("keep").split(",");
for (const ramp of keep) if (!LAMPLIGHT_RAMPS[ramp]) fail(`unknown ramp ${ramp}`);

const browser = await chromium.launch();
const page = await browser.newPage();
const type = source.endsWith(".png") ? "png" : source.endsWith(".webp") ? "webp" : "jpeg";
const sourceUrl = `data:image/${type};base64,${readFileSync(source).toString("base64")}`;
const image = await page.evaluate(
  async ({ sourceUrl, box }) => {
    const img = await new Promise((resolve) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.src = sourceUrl;
    });
    const [x, y, w, h] = box
      ? box.split(",").map(Number)
      : [0, 0, img.naturalWidth, img.naturalHeight];
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext("2d");
    context.drawImage(img, x, y, w, h, 0, 0, w, h);
    return { width: w, height: h, data: Array.from(context.getImageData(0, 0, w, h).data) };
  },
  { sourceUrl, box: flags.get("box") },
);
await browser.close();

const { width: W, height: H, data } = image;
const rgbAt = (x, y) => {
  const i = (y * W + x) * 4;
  return { r: data[i], g: data[i + 1], b: data[i + 2], a: data[i + 3] };
};

const toLinear = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lab = ({ r, g, b }) => {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((t * 24389) / 27 + 16) / 116);
  const fx = f((0.4124 * lr + 0.3576 * lg + 0.1805 * lb) / 0.95047);
  const fy = f(0.2126 * lr + 0.7152 * lg + 0.0722 * lb);
  const fz = f((0.0193 * lr + 0.1192 * lg + 0.9505 * lb) / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
};
const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

const L = new Float64Array(W * H);
for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) L[y * W + x] = lab(rgbAt(x, y))[0];

function edgeProfile(along) {
  const length = along === "x" ? W : H;
  const across = along === "x" ? H : W;
  const profile = new Float64Array(length);
  for (let i = 1; i < length; i += 1) {
    let sum = 0;
    for (let j = 0; j < across; j += 1) {
      const here = along === "x" ? L[j * W + i] : L[i * W + j];
      const before = along === "x" ? L[j * W + i - 1] : L[(i - 1) * W + j];
      sum += Math.abs(here - before) > 3 ? 1 : 0;
    }
    profile[i] = sum / across;
  }
  return profile;
}

function bestGrid(profile, cells) {
  const mean = profile.reduce((s, v) => s + v, 0) / profile.length;
  const results = [];
  for (const cell of cells) {
    let best = { score: -Infinity, offset: 0 };
    for (let offset = 0; offset < cell; offset += 0.25) {
      let sum = 0;
      let count = 0;
      for (let at = offset; at < profile.length; at += cell) {
        const index = Math.round(at);
        if (index > 0 && index < profile.length) {
          sum += profile[index];
          count += 1;
        }
      }
      const score = count ? sum / count - mean : -Infinity;
      if (score > best.score) best = { score, offset };
    }
    results.push({ cell, ...best });
  }
  return results.reduce((a, b) => (b.score > a.score ? b : a));
}

const minCell = Number(flags.get("min-cell") ?? 4);

function detectCell(profile) {
  const candidates = [];
  for (let cell = minCell; cell <= 64; cell = Math.round((cell + 0.05) * 100) / 100)
    candidates.push(cell);
  const scored = candidates.map((cell) => bestGrid(profile, [cell]));
  const top = Math.max(...scored.map((r) => r.score));
  const pick = scored.find((r) => r.score >= 0.7 * top);
  return { cell: pick.cell, fit: pick.score / top };
}

let cellSize;
let offsetX;
let offsetY;
const profileX = edgeProfile("x");
const profileY = edgeProfile("y");
if (flags.has("cell")) {
  cellSize = Number(flags.get("cell"));
} else {
  const gx = detectCell(profileX);
  const gy = detectCell(profileY);
  cellSize = (gx.cell + gy.cell) / 2;
  console.log(
    `detected cell x ${gx.cell} (fit ${gx.fit.toFixed(2)}) y ${gy.cell} (fit ${gy.fit.toFixed(2)})`,
  );
}
if (flags.has("offset")) {
  [offsetX, offsetY] = flags.get("offset").split(",").map(Number);
} else {
  offsetX = bestGrid(profileX, [cellSize]).offset;
  offsetY = bestGrid(profileY, [cellSize]).offset;
}
console.log(`grid cell ${cellSize.toFixed(2)}, offset ${offsetX},${offsetY}`);

const columns = Math.floor((W - offsetX) / cellSize);
const rows = Math.floor((H - offsetY) / cellSize);
const cellPixels = [];
for (let row = 0; row < rows; row += 1) {
  for (let column = 0; column < columns; column += 1) {
    const x0 = offsetX + column * cellSize;
    const y0 = offsetY + row * cellSize;
    const inset = cellSize * 0.25;
    const pixels = [];
    for (let y = Math.ceil(y0 + inset); y < y0 + cellSize - inset; y += 1) {
      for (let x = Math.ceil(x0 + inset); x < x0 + cellSize - inset; x += 1) {
        if (x < W && y < H) pixels.push(rgbAt(x, y));
      }
    }
    if (pixels.length === 0)
      pixels.push(
        rgbAt(
          Math.min(W - 1, Math.round(x0 + cellSize / 2)),
          Math.min(H - 1, Math.round(y0 + cellSize / 2)),
        ),
      );
    cellPixels.push(pixels);
  }
}

const k = Number(flags.get("colours") ?? 16);
const allLab = cellPixels.flat().map(lab);
let centres = [];
const step = Math.max(1, Math.floor(allLab.length / 4000));
const sample = allLab.filter((_, i) => i % step === 0);
centres.push(sample[0]);
while (centres.length < k) {
  let far = sample[0];
  let farD = -1;
  for (const p of sample) {
    const d = Math.min(...centres.map((c) => distance(c, p)));
    if (d > farD) {
      farD = d;
      far = p;
    }
  }
  centres.push(far);
}
for (let round = 0; round < 12; round += 1) {
  const sums = centres.map(() => [0, 0, 0, 0]);
  for (const p of sample) {
    let best = 0;
    for (let c = 1; c < centres.length; c += 1)
      if (distance(centres[c], p) < distance(centres[best], p)) best = c;
    sums[best][0] += p[0];
    sums[best][1] += p[1];
    sums[best][2] += p[2];
    sums[best][3] += 1;
  }
  centres = centres.map((c, i) =>
    sums[i][3] ? sums[i].slice(0, 3).map((v) => v / sums[i][3]) : c,
  );
}
const nearestCentre = (p) => {
  let best = 0;
  for (let c = 1; c < centres.length; c += 1)
    if (distance(centres[c], p) < distance(centres[best], p)) best = c;
  return best;
};

const cellColour = cellPixels.map((pixels) => {
  const votes = new Map();
  for (const pixel of pixels) {
    const c = nearestCentre(lab(pixel));
    votes.set(c, (votes.get(c) ?? 0) + 1);
  }
  return [...votes.entries()].sort((a, b) => b[1] - a[1])[0][0];
});

const bgFlag = flags.get("bg") ?? "auto";
const bgTolerance = Number(flags.get("bg-tolerance") ?? 18);
let bgLab = null;
if (bgFlag === "auto") {
  const border = [];
  for (let column = 0; column < columns; column += 1)
    border.push(cellColour[column], cellColour[(rows - 1) * columns + column]);
  for (let row = 0; row < rows; row += 1)
    border.push(cellColour[row * columns], cellColour[row * columns + columns - 1]);
  const counts = new Map();
  for (const c of border) counts.set(c, (counts.get(c) ?? 0) + 1);
  bgLab = centres[[...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]];
} else if (bgFlag !== "none") {
  const n = Number.parseInt(bgFlag.slice(1), 16);
  bgLab = lab({ r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 });
}
const isBackground = cellColour.map(
  (c) => bgLab !== null && distance(centres[c], bgLab) < bgTolerance,
);

const rampCandidates = keep.flatMap((ramp) =>
  LAMPLIGHT_RAMPS[ramp].map((colour, shade) => ({ ramp, shade, lab: lab(colour) })),
);
const snap = centres.map((centre) =>
  rampCandidates.reduce((best, candidate) =>
    distance(candidate.lab, centre) < distance(best.lab, centre) ? candidate : best,
  ),
);

const material = cellColour.map((c, i) =>
  isBackground[i] ? null : { ramp: snap[c].ramp, shade: snap[c].shade },
);
if (flags.has("outline")) {
  const [ramp, shade] = flags.get("outline").split(":");
  const original = material.slice();
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const i = row * columns + column;
      if (!original[i]) continue;
      const touches = [
        [column - 1, row],
        [column + 1, row],
        [column, row - 1],
        [column, row + 1],
      ].some(
        ([cx, cy]) =>
          cx < 0 || cy < 0 || cx >= columns || cy >= rows || !original[cy * columns + cx],
      );
      if (touches) material[i] = { ramp, shade: Number(shade) };
    }
  }
}

const kept = material.map((m, i) => (m ? i : -1)).filter((i) => i >= 0);
if (kept.length === 0) fail("every cell is background; check --bg");
const left = Math.min(...kept.map((i) => i % columns));
const right = Math.max(...kept.map((i) => i % columns));
const top = Math.min(...kept.map((i) => Math.floor(i / columns)));
const bottom = Math.max(...kept.map((i) => Math.floor(i / columns)));

const symbols = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=?@^~<>:;";
const legend = new Map();
const patternRows = [];
for (let row = top; row <= bottom; row += 1) {
  let line = "";
  for (let column = left; column <= right; column += 1) {
    const m = material[row * columns + column];
    if (!m) {
      line += ".";
      continue;
    }
    const key = `${m.ramp}:${m.shade}`;
    if (!legend.has(key)) {
      if (legend.size >= symbols.length) fail("too many distinct materials");
      legend.set(key, symbols[legend.size]);
    }
    line += legend.get(key);
  }
  patternRows.push(line);
}

const camel = name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const pascal = camel[0].toUpperCase() + camel.slice(1);
const legendLines = [...legend.entries()].map(([key, symbol]) => {
  const [ramp, shade] = key.split(":");
  return `  ${JSON.stringify(symbol)}: { ramp: "${ramp}", shade: ${shade} },`;
});
mkdirSync("src/core/traced", { recursive: true });
writeFileSync(
  `src/core/traced/${name}.ts`,
  `import type { Material } from "../palette";
import type { Shape } from "../raster";

const LEGEND: Readonly<Record<string, Material>> = {
${legendLines.join("\n")}
};

const ROWS: readonly string[] = [
${patternRows.map((row) => `  ${JSON.stringify(row)},`).join("\n")}
];

export const TRACED_${camel.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase()}_SIZE = { width: ${right - left + 1}, height: ${bottom - top + 1} } as const;

export function traced${pascal}(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
`,
);

const fromLab = ([l, a, b]) => {
  const fy = (l + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const inv = (t) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));
  const [x, y, z] = [inv(fx) * 0.95047, inv(fy), inv(fz) * 1.08883];
  const lin = [
    3.2406 * x - 1.5372 * y - 0.4986 * z,
    -0.9689 * x + 1.8758 * y + 0.0415 * z,
    0.0557 * x - 0.204 * y + 1.057 * z,
  ];
  return lin.map((v) =>
    Math.round(
      255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)),
    ),
  );
};
const scale = Math.max(1, Math.round(480 / Math.max(W, H)));
const panelW = W * scale;
const panelH = H * scale;
const gap = 8;
const fullW = panelW * 3 + gap * 4;
const fullH = panelH + gap * 2;
const pixels = Buffer.alloc(fullW * fullH * 3, 40);
const put = (px, py, [r, g, b]) => {
  const at = (py * fullW + px) * 3;
  pixels[at] = r;
  pixels[at + 1] = g;
  pixels[at + 2] = b;
};
for (let y = 0; y < panelH; y += 1) {
  for (let x = 0; x < panelW; x += 1) {
    const { r, g, b } = rgbAt(Math.floor(x / scale), Math.floor(y / scale));
    put(gap + x, gap + y, [r, g, b]);
    const column = Math.floor((x / scale - offsetX) / cellSize);
    const row = Math.floor((y / scale - offsetY) / cellSize);
    if (column < 0 || row < 0 || column >= columns || row >= rows) continue;
    const i = row * columns + column;
    const checker = (Math.floor(x / 8) + Math.floor(y / 8)) % 2 ? [70, 70, 70] : [90, 90, 90];
    put(2 * gap + panelW + x, gap + y, isBackground[i] ? checker : fromLab(centres[cellColour[i]]));
    const m = material[i];
    const c = m && LAMPLIGHT_RAMPS[m.ramp][m.shade];
    put(3 * gap + 2 * panelW + x, gap + y, c ? [c.r, c.g, c.b] : checker);
  }
}
writeRgbPng(`brain/shots/pixelize-${name}.png`, fullW, fullH, pixels);
console.log(
  `grid ${columns}x${rows} cells of ${cellSize.toFixed(2)}px; kept ${right - left + 1}x${bottom - top + 1}; ${legend.size} materials`,
);
console.log(`wrote src/core/traced/${name}.ts and brain/shots/pixelize-${name}.png`);
