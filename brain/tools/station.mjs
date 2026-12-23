import { mkdirSync } from "node:fs";
import {
  PAINTING_FRAMES,
  PAINTING_HEIGHT,
  PAINTING_SHEET,
  PAINTING_TOP,
  PAINTING_WIDTH,
} from "../../src/core/painting.ts";
import { balcony } from "./station/balcony.mjs";
import { barrier, barrierFeet } from "./station/barrier.mjs";
import { furniture, pieces } from "./station/furniture.mjs";
import { exhibits, pedestals } from "./station/exhibits.mjs";
import { clock } from "./station/clock.mjs";
import { casement } from "./station/windows.mjs";
import { cornerstone } from "./station/cornerstone.mjs";
import { founderStatue } from "./station/founder-statue.mjs";
import { width, height, pixels } from "./station/pixels.mjs";
import { room } from "./station/room.mjs";
import { atmosphere, backdrop, decorate, focus, bloom, stand } from "./station/lighting.mjs";
import { writeRgbaPng, writeRgbPng } from "./png.mjs";
const FAINT = 8;
function gallery(daylight, displays) {
  room();
  backdrop(daylight, displays);
  const shown = decorate(() => exhibits(displays));
  decorate(furniture, true);
  atmosphere(displays);
  focus();
  bloom();
  const hidden = (x, y) => {
    const i = y * width + x;
    return shown[i] || shown[i - 1] || shown[i + 1] || shown[i - width] || shown[i + width];
  };
  clock(hidden);
  casement(hidden);
  cornerstone();
  return pixels.slice();
}
function save(file, swatches, w, h) {
  const data = Buffer.alloc(w * h * 3);
  swatches.forEach((color, i) => data.writeUIntBE(color, i * 3, 3));
  writeRgbPng("src/render/" + file + ".png", w, h, data);
}
function saveLayer(file, swatches, w, h) {
  const data = Buffer.alloc(w * h * 4);
  swatches.forEach((color, i) => {
    if (color !== null) data.writeUInt32BE(((color << 8) | 255) >>> 0, i * 4);
  });
  writeRgbaPng(file, w, h, data);
}
const cutout = (lit, mask) => Array.from(lit, (color, i) => (mask[i] ? color : null));
const floorStrip = (swatches) => swatches.subarray(width * 160, width * 240);
const changes = (from, to) => Array.from(to, (color, i) => (color === from[i] ? null : color));
function near(marked, i, reach) {
  for (let y = -reach; y <= reach; y++)
    for (let x = -reach; x <= reach; x++) if (marked[i + y * width + x]) return true;
  return false;
}
function artwork(cx, piece, frame) {
  pixels.fill(0);
  piece.draw(cx, frame);
  return pixels.slice();
}
function lightAdded(from, to) {
  let light = 0;
  for (const bits of [16, 8, 0]) {
    const added = ((to >> bits) & 255) - ((from >> bits) & 255);
    if (added < 0) return null;
    light |= added << bits;
  }
  return light;
}
function lightLost(from, to) {
  return Math.max(...[16, 8, 0].map((bits) => ((from >> bits) & 255) - ((to >> bits) & 255)));
}
const isRounding = (light) => [16, 8, 0].every((bits) => ((light >> bits) & 255) <= 1);
function layers(cx, piece) {
  const pedestal = gallery(true, [{ cx }]);
  const still = gallery(true, [{ cx, piece, frame: 0 }]);
  const stillArt = artwork(cx, piece, 0);
  const frames = Array.from({ length: PAINTING_FRAMES }, (_, frame) => {
    const art = artwork(cx, piece, frame);
    const moved = art.map((color, i) => Number(color !== stillArt[i]));
    const lit = gallery(true, [{ cx, piece, frame }]);
    return { art, lit: still.map((color, i) => (near(moved, i, 3) ? lit[i] : color)) };
  });
  const covers = ({ art }, i) =>
    art[i] || art[i - 1] || art[i + 1] || art[i - width] || art[i + width];
  const light = pedestal.map((color, i) => {
    const open = frames.find((frame) => !covers(frame, i));
    if (!open) return 0;
    const added = lightAdded(color, open.lit[i]);
    if (added === null && lightLost(color, open.lit[i]) <= FAINT) pedestal[i] = open.lit[i];
    return added ?? 0;
  });
  const sheet = Array(PAINTING_SHEET.width * PAINTING_SHEET.height).fill(null);
  const left = cx - PAINTING_WIDTH / 2;
  pedestal.forEach((color, i) => {
    const x = (i % width) - left;
    const y = Math.floor(i / width) - PAINTING_TOP;
    const inside = x >= 0 && x < PAINTING_WIDTH && y >= 0 && y < PAINTING_HEIGHT;
    const put = (cell, value) => {
      if (!inside) throw Error(`The piece reaches past its painting at ${x}, ${y}`);
      sheet[y * PAINTING_SHEET.width + cell * PAINTING_WIDTH + x] = value;
    };
    frames.forEach((frame, cell) => {
      if (covers(frame, i) || lightAdded(color, frame.lit[i]) !== light[i]) put(cell, frame.lit[i]);
    });
    if (light[i] && (inside || !isRounding(light[i]))) put(PAINTING_FRAMES, light[i]);
  });
  return { pedestal, sheet };
}
balcony();
const shade = gallery(false, []);
save("station-shade", floorStrip(shade), width, 80);
const empty = gallery(true, []);
save("station-gallery", empty, width, height);
pixels.set(empty);
stand(() => barrier(320, 164), barrierFeet(320, 164));
mkdirSync("src/render/barriers", { recursive: true });
saveLayer("src/render/barriers/back-arch.png", changes(empty, pixels), width, height);
mkdirSync("src/render/pedestals", { recursive: true });
for (const [name, { cx, exhibit, piece }] of Object.entries(pedestals)) {
  const { pedestal, sheet } = layers(cx, piece);
  const file = "src/render/pedestals/" + name;
  saveLayer(file + ".png", changes(empty, pedestal), width, height);
  const strip = changes(floorStrip(shade), floorStrip(gallery(false, [{ cx }])));
  saveLayer(file + "-shade.png", strip, width, 80);
  const painting = `public/exhibits/${exhibit}/painting.png`;
  saveLayer(painting, sheet, PAINTING_SHEET.width, PAINTING_SHEET.height);
}
mkdirSync("src/render/founder-statue", { recursive: true });
const statue = founderStatue(empty, floorStrip(shade));
const marble = "src/render/founder-statue/marble-book";
saveLayer(marble + ".png", changes(empty, statue.lit), width, height);
saveLayer(marble + "-shade.png", changes(floorStrip(shade), statue.unlit), width, 80);
mkdirSync("src/render/pieces", { recursive: true });
for (const [name, paint] of Object.entries(pieces)) {
  pixels.fill(0);
  paint();
  saveLayer("src/render/pieces/" + name + ".png", cutout(empty, pixels), width, height);
}
saveLayer("src/render/pieces/founder-statue.png", cutout(statue.lit, statue.body), width, height);
