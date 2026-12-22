// Cel recipes for the up-left study. Coordinates use the D2 grid before its four rows of padding.
const { colors, PNG, sprites } = require("./fit.cjs");
const fs = require("node:fs"),
  path = require("node:path");
const alphabet = ".#hHsf*JxTtDbCw+";

const d2 = PNG.sync.read(fs.readFileSync(path.join(sprites, "visitor-d2.png")));
const matrix = () => Array.from({ length: 80 }, () => Array(48).fill(0));
function cell(col) {
  const out = matrix();
  for (let y = 0; y < 80; y++)
    for (let x = 0; x < 48; x++) {
      const i = ((y + 80 * Math.floor(col / 8)) * d2.width + 48 * (col % 8) + x) * 4;
      if (d2.data[i + 3]) out[y][x] = colors.findIndex((c) => c.equals(d2.data.subarray(i, i + 3)));
    }
  return out;
}
const idle = cell(5);
const layers = [
  "Right hand",
  "Right sleeve",
  "Right leg",
  "Right shoe",
  "Pelvis",
  "Left leg",
  "Left shoe",
  "Jacket",
  "Left hand",
  "Left sleeve",
  "Collar",
  "Head",
];
function drawing() {
  const planes = Object.fromEntries(layers.map((k) => [k, matrix()]));
  function dot(k, x, y, v) {
    if (!v) return;
    if (x < 0 || x > 47 || y < -4 || y > 75 || v < 0) throw Error([k, x, y, v].join(" "));
    planes[k][y + 4][x] = v;
  }
  function line(k, y, l, r, color = 1) {
    for (let x = l; x <= r; x++) dot(k, x, y, color);
  }
  function stamp(k, x, y, pattern) {
    pattern
      .split("/")
      .forEach((row, j) => [...row].forEach((c, i) => dot(k, x + i, y + j, alphabet.indexOf(c))));
  }
  function band(k, y, l, r, c) {
    line(k, y, l, r);
    line(k, y, l + 1, r - 1, c);
  }
  return { planes, dot, line, stamp, band };
}
const merge = (planes) =>
  Object.values(planes).reduce(
    (a, p) => a.map((row, y) => row.map((v, x) => p[y][x] || v)),
    matrix(),
  );
function draw(frames, scale, cols = frames.length, matte = true) {
  const width = cols * 48 * scale,
    height = Math.ceil(frames.length / cols) * 80 * scale;
  const png = new PNG({ width, height });
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const u = Math.floor(x / scale),
        v = Math.floor(y / scale);
      const c = frames[Math.floor(u / 48) + cols * Math.floor(v / 80)]?.[v % 80][u % 48] ?? 0;
      if (c || matte) {
        const k = (y * width + x) * 4;
        colors[c].copy(png.data, k);
        png.data[k + 3] = 255;
      }
    }
  return PNG.sync.write(png);
}
module.exports = { merge, draw, drawing, idle, layers, cell };
