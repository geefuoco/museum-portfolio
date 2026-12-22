import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { chromium } from "@playwright/test";
import { LAMPLIGHT_RAMPS } from "../../src/core/palette.ts";

const usage = `usage: node brain/tools/trace.mjs <name> <x> <y> <w> <h> --keep ramp,ramp [options]
  x y w h: box in source image pixels (default source references/STYLE-REF.jpeg, 1344 wide).
  --keep: ramps the object is made of. --drop: ramps that mean background (pixels nearest to them become transparent).
  --source image: trace from another image. --width: native width of the result (default: w scaled by 640 / source width).
  --polygon "x,y x,y ...": outline of the object in result pixels (even-odd); inside is kept and matched to --keep ramps
      only, outside is dropped (read coordinates off the preview).
  --tolerance n: Lab distance under which a pixel counts as a --drop colour (default 22).
  --holes: inside the polygon, drop 4-connected runs of background-like pixels (Lab distance to a --drop ramp under
      --hole-tolerance and nearer --drop than --keep, or Lab hue inside --hole-hue) of at least --hole-min pixels.
  --hole-tolerance n (default --tolerance). --hole-hue "min-max[,minChroma]": Lab hue range in degrees (min > max wraps).
  --hole-min n: smallest run that becomes a hole (default 2).
  --patch "sx,sy,w,h:dx,dy[,dw,dh]": copy result cells sx,sy,w,h to dx,dy, tiled over dw,dh (default w,h). Repeatable.
  --mirror left|right[@axis]: copy the named half over the other, reflected about column axis (default: polygon or
      object centre; col c takes col 2*axis - c).
  --fringe n: clean the outermost n rings of kept pixels: a pixel nearer its transparent neighbours' source colour than
      its inner neighbours' is dropped, the rest darken by --fringe-darken shades (default 1).
  --outline ramp:shade: paint a 1px outline on the object's edge (holes included). --outline-mode inside (default,
      replaces edge pixels lighter than the outline) or outside (adds a ring on transparent pixels).
  --fill "x,y,w,h:ramp:shade": set result cells to one material. Repeatable.
  --no-trim: keep the full box; by default empty margin rows and columns are cut.
  --save-config: also write the exact command to brain/tools/traces/<name>.sh.
  Stage order: classify, holes, patch, mirror, fringe, outline, fill, trim. Coordinates for polygon, patch, mirror and
  fill are untrimmed result pixels, as in the preview.
  Writes src/core/traced/<name>.ts (a pattern Shape) and brain/shots/trace-<name>.png (preview: source crop, traced,
  both untrimmed, 6x), and prints the kept bounding box and a bottom-centre anchor offset.`;

const booleanFlags = new Set(["holes", "no-trim", "save-config"]);
const repeatableFlags = new Set(["patch", "fill"]);
const args = process.argv.slice(2);
const flags = new Map();
const positional = [];
for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (!arg.startsWith("--")) {
    positional.push(arg);
    continue;
  }
  const key = arg.slice(2);
  const value = booleanFlags.has(key) ? true : args[(index += 1)];
  if (value === undefined) {
    console.error(`--${key} needs a value\n${usage}`);
    process.exit(1);
  }
  if (repeatableFlags.has(key)) {
    flags.set(key, [...(flags.get(key) ?? []), value]);
  } else {
    flags.set(key, value);
  }
}
const flag = (key, fallback) => (flags.has(key) ? flags.get(key) : fallback);
const [name, ...box] = positional;
const [bx, by, bw, bh] = box.map(Number);
if (!name || [bx, by, bw, bh].some((value) => !Number.isFinite(value)) || !flag("keep")) {
  console.error(usage);
  process.exit(1);
}
const fail = (message) => {
  console.error(message);
  process.exit(1);
};
const checkRamp = (ramp) => {
  if (!LAMPLIGHT_RAMPS[ramp])
    fail(`unknown ramp ${ramp}; ramps: ${Object.keys(LAMPLIGHT_RAMPS).join(", ")}`);
};
const parseMaterial = (text) => {
  const [ramp, shade] = text.split(":");
  checkRamp(ramp);
  const s = Number(shade);
  if (!Number.isInteger(s) || s < 0 || s > 8) fail(`bad shade in ${text}`);
  return { ramp, shade: s, colour: LAMPLIGHT_RAMPS[ramp][s] };
};
const source = flag("source", "references/STYLE-REF.jpeg");
const keep = flag("keep").split(",");
const drop = flag("drop", "").split(",").filter(Boolean);
[...keep, ...drop].forEach(checkRamp);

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
    return {
      width: outWidth,
      height: outHeight,
      data: Array.from(context.getImageData(0, 0, outWidth, outHeight).data),
    };
  },
  { sourceUrl, bx, by, bw, bh, width: flag("width") },
);
const W = sampled.width;
const H = sampled.height;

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
const distance = (a, b) => Math.sqrt(a.reduce((sum, value, i) => sum + (value - b[i]) ** 2, 0));
const candidates = [...keep, ...drop].flatMap((ramp) =>
  LAMPLIGHT_RAMPS[ramp].map((colour, shade) => ({ ramp, shade, colour, lab: lab(colour) })),
);
const keepCandidates = candidates.filter((candidate) => keep.includes(candidate.ramp));
const dropCandidates = candidates.filter((candidate) => drop.includes(candidate.ramp));
const nearestOf = (list, target) =>
  list.reduce(
    (best, candidate) => {
      const d = distance(candidate.lab, target);
      return d < best.d ? { d, candidate } : best;
    },
    { d: Infinity, candidate: list[0] },
  );

const pixelLab = Array.from({ length: W * H }, (_, index) =>
  lab({
    r: sampled.data[index * 4],
    g: sampled.data[index * 4 + 1],
    b: sampled.data[index * 4 + 2],
  }),
);
const neighbours4 = (index) => {
  const x = index % W;
  const y = Math.floor(index / W);
  return [
    x > 0 ? index - 1 : -1,
    x < W - 1 ? index + 1 : -1,
    y > 0 ? index - W : -1,
    y < H - 1 ? index + W : -1,
  ].filter((n) => n >= 0);
};
const onBorder = (index) => {
  const x = index % W;
  const y = Math.floor(index / W);
  return x === 0 || y === 0 || x === W - 1 || y === H - 1;
};

const tolerance = Number(flag("tolerance", "22"));
const nearDrop = (index) =>
  dropCandidates.some((candidate) => distance(candidate.lab, pixelLab[index]) < tolerance);
const background = new Uint8Array(W * H);
const queue = [];
for (let index = 0; index < W * H; index += 1) {
  if (onBorder(index)) queue.push(index);
}
while (queue.length > 0) {
  const index = queue.pop();
  if (background[index] || !nearDrop(index)) continue;
  background[index] = 1;
  queue.push(...neighbours4(index));
}
const kept = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !background[y * W + x];
for (let y = 0; y < H; y += 1) {
  for (let x = 0; x < W; x += 1) {
    const count = [kept(x - 1, y), kept(x + 1, y), kept(x, y - 1), kept(x, y + 1)].filter(
      Boolean,
    ).length;
    if (count <= 1) background[y * W + x] = 1;
  }
}

const polygonFlag = flag("polygon");
const polygon = polygonFlag
  ? polygonFlag
      .trim()
      .split(/\s+/)
      .map((pair) => pair.split(",").map(Number))
  : null;
const insidePolygon = (px, py) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

const cells = new Array(W * H).fill(null);
for (let index = 0; index < W * H; index += 1) {
  const x = index % W;
  const y = Math.floor(index / W);
  const inShape = polygon ? insidePolygon(x + 0.5, y + 0.5) : null;
  if (inShape === false) continue;
  const match = nearestOf(inShape ? keepCandidates : candidates, pixelLab[index]).candidate;
  if (inShape === null && (background[index] || drop.includes(match.ramp))) continue;
  cells[index] = { ramp: match.ramp, shade: match.shade };
}

if (flag("holes")) {
  const holeTolerance = Number(flag("hole-tolerance", String(tolerance)));
  const holeMin = Number(flag("hole-min", "2"));
  const hueFlag = flag("hole-hue");
  const [hueRange, minChroma = "0"] = hueFlag ? hueFlag.split(",") : [];
  const [hueFrom, hueTo] = hueRange ? hueRange.split("-").map(Number) : [];
  const hueMatch = (index) => {
    if (!hueFlag) return false;
    const [, a, b] = pixelLab[index];
    const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
    const inRange =
      hueFrom <= hueTo ? hue >= hueFrom && hue <= hueTo : hue >= hueFrom || hue <= hueTo;
    return inRange && Math.hypot(a, b) >= Number(minChroma);
  };
  const dropMatch = (index) => {
    if (dropCandidates.length === 0) return false;
    const toDrop = nearestOf(dropCandidates, pixelLab[index]).d;
    return toDrop < holeTolerance && toDrop < nearestOf(keepCandidates, pixelLab[index]).d;
  };
  const holeLike = (index) => cells[index] !== null && (dropMatch(index) || hueMatch(index));
  const seen = new Uint8Array(W * H);
  let holes = 0;
  for (let start = 0; start < W * H; start += 1) {
    if (seen[start] || !holeLike(start)) continue;
    const run = [];
    const stack = [start];
    seen[start] = 1;
    while (stack.length > 0) {
      const index = stack.pop();
      run.push(index);
      for (const n of neighbours4(index)) {
        if (!seen[n] && holeLike(n)) {
          seen[n] = 1;
          stack.push(n);
        }
      }
    }
    if (run.length >= holeMin) {
      run.forEach((index) => (cells[index] = null));
      holes += run.length;
    }
  }
  console.log(`holes: dropped ${holes} pixels`);
}

const parseNumbers = (text) => text.split(",").map(Number);
for (const patch of flag("patch", [])) {
  const [from, to] = patch.split(":");
  const [sx, sy, w, h] = parseNumbers(from);
  const [dx, dy, dw = w, dh = h] = parseNumbers(to);
  const copy = cells.slice();
  for (let y = 0; y < dh; y += 1) {
    for (let x = 0; x < dw; x += 1) {
      const tx = dx + x;
      const ty = dy + y;
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
      cells[ty * W + tx] = copy[(sy + (y % h)) * W + sx + (x % w)];
    }
  }
}

const keptColumns = () => {
  const columns = [];
  cells.forEach((cell, index) => cell && columns.push(index % W));
  return columns;
};
const mirrorFlag = flag("mirror");
if (mirrorFlag) {
  const [side, axisText] = mirrorFlag.split("@");
  if (side !== "left" && side !== "right") fail(`--mirror takes left or right, not ${side}`);
  const xs = polygon ? polygon.map(([x]) => x) : keptColumns();
  const axis = axisText ? Number(axisText) : (Math.min(...xs) + Math.max(...xs)) / 2;
  const copy = cells.slice();
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const target = side === "left" ? x > axis : x < axis;
      const from = Math.round(2 * axis - x);
      if (!target) continue;
      cells[y * W + x] = from >= 0 && from < W ? copy[y * W + from] : null;
    }
  }
  console.log(`mirror: ${side} half copied about column ${axis}`);
}

const fringe = Number(flag("fringe", "0"));
if (fringe > 0) {
  const darken = Number(flag("fringe-darken", "1"));
  const depth = new Array(W * H).fill(Infinity);
  const frontier = [];
  for (let index = 0; index < W * H; index += 1) {
    if (!cells[index]) continue;
    if (onBorder(index) || neighbours4(index).some((n) => !cells[n])) {
      depth[index] = 1;
      frontier.push(index);
    }
  }
  for (let ring = 1; ring < fringe; ring += 1) {
    const next = [];
    for (const index of frontier.splice(0)) {
      for (const n of neighbours4(index)) {
        if (cells[n] && depth[n] === Infinity) {
          depth[n] = ring + 1;
          next.push(n);
        }
      }
    }
    frontier.push(...next);
  }
  const mean = (indices) =>
    indices.length === 0
      ? null
      : [0, 1, 2].map((k) => indices.reduce((sum, i) => sum + pixelLab[i][k], 0) / indices.length);
  const around = (index) => {
    const x = index % W;
    const y = Math.floor(index / W);
    const found = [];
    for (let oy = -1; oy <= 1; oy += 1) {
      for (let ox = -1; ox <= 1; ox += 1) {
        const nx = x + ox;
        const ny = y + oy;
        if ((ox || oy) && nx >= 0 && ny >= 0 && nx < W && ny < H) found.push(ny * W + nx);
      }
    }
    return found;
  };
  const before = cells.slice();
  let dropped = 0;
  let darkened = 0;
  for (let index = 0; index < W * H; index += 1) {
    if (!before[index] || depth[index] > fringe) continue;
    const near = around(index);
    const outside = mean(near.filter((n) => !before[n]));
    const inner = mean(near.filter((n) => before[n] && depth[n] > depth[index]));
    if (outside && inner && distance(pixelLab[index], outside) < distance(pixelLab[index], inner)) {
      cells[index] = null;
      dropped += 1;
    } else {
      cells[index] = { ...before[index], shade: Math.max(0, before[index].shade - darken) };
      darkened += 1;
    }
  }
  console.log(`fringe: dropped ${dropped}, darkened ${darkened}`);
}

const outlineFlag = flag("outline");
if (outlineFlag) {
  const outline = parseMaterial(outlineFlag);
  const mode = flag("outline-mode", "inside");
  if (mode !== "inside" && mode !== "outside")
    fail(`--outline-mode takes inside or outside, not ${mode}`);
  const outlineL = lab(outline.colour)[0];
  const before = cells.slice();
  for (let index = 0; index < W * H; index += 1) {
    const cell = before[index];
    if (
      mode === "inside" &&
      cell &&
      (onBorder(index) || neighbours4(index).some((n) => !before[n]))
    ) {
      if (lab(LAMPLIGHT_RAMPS[cell.ramp][cell.shade])[0] > outlineL) {
        cells[index] = { ramp: outline.ramp, shade: outline.shade };
      }
    }
    if (mode === "outside" && !cell && neighbours4(index).some((n) => before[n])) {
      cells[index] = { ramp: outline.ramp, shade: outline.shade };
    }
  }
}

for (const fill of flag("fill", [])) {
  const [area, ramp, shade] = fill.split(":");
  const material = parseMaterial(`${ramp}:${shade}`);
  const [fx, fy, fw, fh] = parseNumbers(area);
  for (let y = fy; y < fy + fh; y += 1) {
    for (let x = fx; x < fx + fw; x += 1) {
      if (x >= 0 && y >= 0 && x < W && y < H)
        cells[y * W + x] = { ramp: material.ramp, shade: material.shade };
    }
  }
}

const occupied = cells.map((cell, index) => (cell ? index : -1)).filter((index) => index >= 0);
if (occupied.length === 0) fail("nothing kept");
const left = Math.min(...occupied.map((i) => i % W));
const right = Math.max(...occupied.map((i) => i % W));
const top = Math.min(...occupied.map((i) => Math.floor(i / W)));
const bottom = Math.max(...occupied.map((i) => Math.floor(i / W)));
const trim = !flag("no-trim");
const [ox, oy, outW, outH] = trim ? [left, top, right - left + 1, bottom - top + 1] : [0, 0, W, H];

const symbols = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=?@^~<>:;";
const legend = new Map();
const rows = [];
for (let y = oy; y < oy + outH; y += 1) {
  let row = "";
  for (let x = ox; x < ox + outW; x += 1) {
    const cell = cells[y * W + x];
    if (!cell) {
      row += ".";
      continue;
    }
    const key = `${cell.ramp}:${cell.shade}`;
    if (!legend.has(key)) {
      if (legend.size >= symbols.length)
        fail("too many distinct materials for one pattern; narrow --keep");
      legend.set(key, symbols[legend.size]);
    }
    row += legend.get(key);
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

export const TRACED_${camel.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase()}_SIZE = { width: ${outW}, height: ${outH} } as const;

export function traced${pascal}(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
`;
mkdirSync("src/core/traced", { recursive: true });
writeFileSync(`src/core/traced/${name}.ts`, ts);

if (flag("save-config")) {
  const quote = (arg) => (/^[\w.,:@\/-]+$/.test(arg) ? arg : `'${arg.replace(/'/g, `'\\''`)}'`);
  const command = [
    "node",
    "brain/tools/trace.mjs",
    ...args.filter((arg) => arg !== "--save-config"),
  ].map(quote);
  mkdirSync("brain/tools/traces", { recursive: true });
  const script = `brain/tools/traces/${name}.sh`;
  writeFileSync(
    script,
    `#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu\${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
${command.join(" ")}
`,
  );
  chmodSync(script, 0o755);
  console.log(`wrote ${script}`);
}

const scale = 6;
const preview = await browser.newPage({
  viewport: { width: W * scale * 2 + 30, height: H * scale + 20 },
});
await preview.setContent(`<body style="margin:0;background:#f0f;display:flex;gap:10px;padding:10px">
<canvas id="a" width="${W}" height="${H}" style="width:${W * scale}px;image-rendering:pixelated"></canvas>
<canvas id="b" width="${W}" height="${H}" style="width:${W * scale}px;image-rendering:pixelated;background:#444"></canvas></body>`);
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
  {
    data: sampled.data,
    traced: cells.map((cell) => (cell ? LAMPLIGHT_RAMPS[cell.ramp][cell.shade] : null)),
    width: W,
    height: H,
  },
);
await preview.screenshot({ path: `brain/shots/trace-${name}.png` });
await browser.close();

const bottomRow = cells.slice(bottom * W, bottom * W + W).flatMap((cell, x) => (cell ? [x] : []));
const footCentre = Math.floor((Math.min(...bottomRow) + Math.max(...bottomRow)) / 2) - ox;
console.log(
  `wrote src/core/traced/${name}.ts (${outW}x${outH}, ${legend.size} materials) and brain/shots/trace-${name}.png`,
);
console.log(
  `kept bbox ${left},${top},${right - left + 1},${bottom - top + 1} (untrimmed result px)${trim ? `, trimmed by ${ox},${oy}` : ", not trimmed"}`,
);
console.log(
  `bottom-centre anchor (pattern top-left from a base point under the last row): x ${-(Math.floor((left + right) / 2) - ox)}, y ${-(bottom - oy + 1)}; bottom row centre at pattern x ${footCentre}`,
);
