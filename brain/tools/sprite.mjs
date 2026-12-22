import { createServer } from "vite";
import { writeRgbPng } from "./png.mjs";

const usage = `usage: node brain/tools/sprite.mjs <out.png> [scale] [facing,facing]
  Renders every Avatar pose (down, up, right, left; idle and walk phases 0.25, 0.5, 0.75) from src/core/avatar.ts
  side by side at <scale>x (default 8) over a flat parquet background, unlit. Rows: facing. Columns: idle, 0.25, 0.5, 0.75.`;

const [out, scaleArg, facingArg] = process.argv.slice(2);
if (!out) {
  console.error(usage);
  process.exit(1);
}
const scale = Number(scaleArg ?? 8);

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});
const avatar = await server.ssrLoadModule("/src/core/avatar.ts");
const raster = await server.ssrLoadModule("/src/core/raster.ts");
const palette = await server.ssrLoadModule("/src/core/palette.ts");
await server.close();

const { width: w, height: h } = avatar.AVATAR_SIZE;
const facings = facingArg ? facingArg.split(",") : ["down", "up", "right", "left"];
const phases = [null, 0.25, 0.5, 0.75];
const gap = 2;
const cols = phases.length;
const rows = facings.length;
const fullW = (cols * (w + gap) + gap) * scale;
const fullH = (rows * (h + gap) + gap) * scale;
const background = palette.colourOf({ ramp: "parquet", shade: 5 });
const pixels = Buffer.alloc(fullW * fullH * 3);
for (let i = 0; i < fullW * fullH; i += 1) {
  pixels[i * 3] = background.r;
  pixels[i * 3 + 1] = background.g;
  pixels[i * 3 + 2] = background.b;
}

facings.forEach((facing, row) => {
  phases.forEach((walkPhase, col) => {
    const frame = raster.createFrame(w, h);
    raster.drawShapes(frame, avatar.avatarShapes({ facing, walkPhase }));
    const left = gap + col * (w + gap);
    const top = gap + row * (h + gap);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const material = raster.materialAt(frame, x, y);
        if (!material) continue;
        const colour = palette.colourOf(material);
        for (let dy = 0; dy < scale; dy += 1) {
          for (let dx = 0; dx < scale; dx += 1) {
            const at = (((top + y) * scale + dy) * fullW + (left + x) * scale + dx) * 3;
            pixels[at] = colour.r;
            pixels[at + 1] = colour.g;
            pixels[at + 2] = colour.b;
          }
        }
      }
    }
  });
});

writeRgbPng(out, fullW, fullH, pixels);
console.log(`wrote ${out} (${fullW}x${fullH})`);
