// Build a fresh layered source in a temporary folder. Only --publish installs it.
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { frames, holds, layers, headings, idles } = require("./cardinal.cjs");
const { merge, cell } = require("./cel.cjs");
const { sprites } = require("./fit.cjs");
const images = frames.map(merge);
for (const [row] of headings.entries()) {
  const offset = row * holds.length;
  assert.deepEqual(images[offset], cell(2 * row));
  for (const image of images.slice(offset, offset + idles))
    assert.deepEqual(image.slice(56), images[offset].slice(56), "Idle feet changed");
}
for (const [i, im] of images.entries())
  for (const [y, row] of im.entries())
    for (const [x, c] of row.entries()) {
      const n = [row[x - 1], row[x + 1], im[y - 1]?.[x], im[y + 1]?.[x]].filter(Boolean).length;
      assert(c === 1 || (c ? n === 4 : n < 4), "Edge or pinhole " + [i, x, y]);
      if (c) assert(n >= 2 || (y < 14 && n === 1), "Stray pixel " + [i, x, y]);
    }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "visitor-four-"));
console.log(dir);
const planes = frames.map((f) =>
  layers.map((k) => f[k].map((row) => row.map((c) => c.toString(16)).join(""))),
);
const names = layers.map((k) => k.replace("Right", "Far").replace("Left", "Near"));
fs.writeFileSync(
  path.join(dir, "walk.json"),
  JSON.stringify({ layers: names, frames: planes, holds, headings, idles }),
);
fs.copyFileSync(path.join(sprites, "visitor-d2.aseprite"), path.join(dir, "visitor-d2.aseprite"));
const binary =
  process.env.ASEPRITE_BIN ??
  "/mnt/c/Program Files (x86)/Steam/steamapps/common/Aseprite/Aseprite.exe";
const native = (p) =>
  /\.exe$/i.test(binary) && process.platform === "linux"
    ? execFileSync("wslpath", ["-w", p], { encoding: "utf8" }).trim()
    : p;
execFileSync(
  binary,
  [
    "--batch",
    "--script-param",
    "dir=" + native(dir),
    "--script",
    native(path.join(__dirname, "cardinal.lua")),
  ],
  { stdio: "inherit", timeout: 45000 },
);
const shots = path.resolve(__dirname, "../../shots");
if (process.argv.includes("--publish")) {
  for (const [file, folder] of [
    ["visitor-four.aseprite", sprites],
    ["visitor-four-walk.gif", shots],
    ["visitor-four-idle.gif", shots],
  ]) {
    fs.copyFileSync(path.join(dir, file), path.join(folder, file), fs.constants.COPYFILE_EXCL);
  }
}
