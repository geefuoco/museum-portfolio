import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createServer } from "vite";
import { writeRgbPng } from "./png.mjs";

const usage = `usage: node brain/tools/regen.mjs <name> <module>#<export>[#<json-arg>] "<prompt>" --keep ramp,ramp [options]
  Redraws an existing sprite as clean pixel art with a local model (stable-diffusion.cpp, SDXL + Pixel Art XL LoRA +
  LCM LoRA, CPU) and converts the result back to a pattern on our ramps.
  1. Draws the shapes returned by <module>'s <export>(json-arg) (a Shape or Shape[]) at 8x on white, centred on a
     --canvas square (default 768). 8x matches the LoRA's own pixel size, so one output cell is one art pixel.
  2. Runs image-to-image from that picture with <prompt> at --strength (default 0.6), --steps (default 8), --seed (1).
  3. Runs pixelize.mjs on the output with --keep, a white background key and --colours (default 16).
  Writes .local-models/out/<name>-init.png, .local-models/out/<name>.png, src/core/traced/<name>.ts and
  brain/shots/pixelize-<name>.png. Needs .local-models (see brain/visual/local-generation.md).`;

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
const [name, target, prompt] = positional;
if (!name || !target || !prompt || !flags.has("keep")) {
  console.error(usage);
  process.exit(1);
}
const [modulePath, exportName, argJson] = target.split("#");
const canvas = Number(flags.get("canvas") ?? 768);
const scale = 8;

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});
const module = await server.ssrLoadModule(modulePath);
const raster = await server.ssrLoadModule("/src/core/raster.ts");
const palette = await server.ssrLoadModule("/src/core/palette.ts");
await server.close();

const made = module[exportName](...(argJson ? [JSON.parse(argJson)] : []));
const shapes = Array.isArray(made) ? made : [made];
const span = canvas / scale;
const frame = raster.createFrame(span * 3, span * 3);
raster.drawShapes(frame, shapes, { x: span, y: span });
let left = Infinity;
let right = -Infinity;
let top = Infinity;
let bottom = -Infinity;
for (let y = 0; y < frame.height; y += 1) {
  for (let x = 0; x < frame.width; x += 1) {
    const material = raster.materialAt(frame, x, y);
    if (material && material.ramp !== "parquet") {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
}
const width = right - left + 1;
const height = bottom - top + 1;
if (width > span || height > span)
  throw new Error(`sprite ${width}x${height} does not fit a ${span} cell canvas`);
const shiftX = Math.floor((span - width) / 2) - left;
const shiftY = Math.floor((span - height) / 2) - top;
const rgb = Buffer.alloc(canvas * canvas * 3, 255);
for (let cy = 0; cy < span; cy += 1) {
  for (let cx = 0; cx < span; cx += 1) {
    const material = raster.materialAt(frame, cx - shiftX, cy - shiftY);
    if (!material || material.ramp === "parquet") continue;
    const { r, g, b } = palette.colourOf(material);
    for (let dy = 0; dy < scale; dy += 1) {
      for (let dx = 0; dx < scale; dx += 1) {
        const at = ((cy * scale + dy) * canvas + cx * scale + dx) * 3;
        rgb[at] = r;
        rgb[at + 1] = g;
        rgb[at + 2] = b;
      }
    }
  }
}
mkdirSync(".local-models/out", { recursive: true });
const init = `.local-models/out/${name}-init.png`;
const out = `.local-models/out/${name}.png`;
writeRgbPng(init, canvas, canvas, rgb);
console.log(`init ${width}x${height} art px -> ${init}`);

const env = { ...process.env, LD_LIBRARY_PATH: ".local-models/bin" };
execFileSync(
  ".local-models/bin/sd-cli",
  [
    "-m",
    ".local-models/sd_xl_base_1.0.safetensors",
    "--vae",
    ".local-models/sdxl-vae-fp16-fix.safetensors",
    "--lora-model-dir",
    ".local-models",
    "--type",
    "q8_0",
    "-p",
    `<lora:pixel-art-xl:1.2> <lora:lcm-lora-sdxl:1> pixel art, ${prompt}, single object, centered, plain white background, game sprite, clean dark outline, flat colours`,
    "-n",
    "blurry, 3d, realistic, photo, text, watermark, drop shadow, gradient, noise, dithering, texture",
    "--sampling-method",
    "lcm",
    "--steps",
    flags.get("steps") ?? "8",
    "--cfg-scale",
    "1.5",
    "-W",
    String(canvas),
    "-H",
    String(canvas),
    "-s",
    flags.get("seed") ?? "1",
    "-t",
    "16",
    "-i",
    init,
    "--strength",
    flags.get("strength") ?? "0.6",
    "-o",
    out,
  ],
  { env, stdio: ["ignore", "ignore", "inherit"] },
);
console.log(`generated ${out}`);

execFileSync(
  "node",
  [
    "brain/tools/pixelize.mjs",
    name,
    out,
    "--keep",
    flags.get("keep"),
    "--bg",
    "#ffffff",
    "--colours",
    flags.get("colours") ?? "16",
    "--cell",
    String(scale),
    "--offset",
    "0,0",
  ],
  { stdio: "inherit" },
);
