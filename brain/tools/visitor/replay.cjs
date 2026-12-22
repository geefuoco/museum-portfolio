// Replay in a fresh directory so an artist's working files are never overwritten.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { PNG, firstPass, colors, restore, sprites } = require("./fit.cjs");
// The crop and pixel corrections belong to these particular drawings.
for (const [id, hash] of Object.entries({
  d1: "c8a19a72f21c865b522b37503e4dd28f3d69ad287d2cc36cfbf146267feb4590",
  d2: "d5da10f1f0a5ebd53d267eadc32f4c7bfa2701fd9161c68f662ccf53b7a42d63",
})) {
  const name = "visitor-" + id + "-concept.png";
  assert.equal(
    createHash("sha256")
      .update(fs.readFileSync(path.join(sprites, name)))
      .digest("hex"),
    hash,
    name + " changed",
  );
}
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "visitor-replay-"));
const models = restore(firstPass(), require("./d1-edits.json"));
fs.writeFileSync(
  path.join(dir, "d1-map.json"),
  JSON.stringify({ models, colors: colors.map((c) => c.toString("hex")) }),
);
console.log("Scratch directory", dir);
const binary =
  process.env.ASEPRITE_BIN ??
  "/mnt/c/Program Files (x86)/Steam/steamapps/common/Aseprite/Aseprite.exe";
const native = (p) =>
  /\.exe$/i.test(binary) && process.platform === "linux"
    ? execFileSync("wslpath", ["-w", p], { encoding: "utf8" }).trim()
    : p;
function run(script) {
  execFileSync(
    binary,
    [
      "--batch",
      "--script-param",
      "dir=" + native(dir),
      "--script",
      native(path.join(__dirname, script)),
    ],
    { stdio: "inherit", timeout: 30000 },
  );
}
function check(file) {
  const read = (folder) => PNG.sync.read(fs.readFileSync(path.join(folder, file)));
  const expected = read(sprites),
    actual = read(dir);
  assert.equal(actual.width, expected.width);
  assert.equal(actual.height, expected.height);
  assert(actual.data.equals(expected.data), file + " changed");
  console.log(file, "matches every RGBA pixel");
}
run("d1.lua");
check("visitor-d1-a.png");
const frames = require("./turn.cjs").poses(models);
assert.equal(frames.length, 26);
fs.writeFileSync(path.join(dir, "turn.json"), JSON.stringify(frames));
run("d2.lua");
const file = "visitor-d2.png";
const sheet = PNG.sync.read(fs.readFileSync(path.join(dir, file)));
assert.equal(sheet.width, 384);
assert.equal(sheet.height, 320);
const expected = Buffer.alloc(sheet.data.length);
for (const [j, { rows }] of frames.entries()) {
  assert.equal(rows.length, 72);
  for (const [y, row] of rows.entries()) {
    assert.equal(row.length, 48);
    for (const [x, v] of row.entries()) {
      const neighbors = [rows[y - 1]?.[x], rows[y + 1]?.[x], row[x - 1], row[x + 1]].filter(
        Boolean,
      ).length;
      assert(
        v === 1 || (v ? neighbors === 4 : neighbors < 4),
        "Check edge or hole at frame " + (j + 1) + " x " + x + " y " + (y + 4),
      );
      if (!v) continue;
      const offset = 4 * ((Math.floor(j / 8) * 80 + 4 + y) * 384 + (j % 8) * 48 + x);
      colors[v].copy(expected, offset);
      expected[offset + 3] = 255;
    }
  }
}
assert.deepEqual(frames[24].rows.slice(44), frames[25].rows.slice(44));
assert(expected.equals(sheet.data), "Aseprite and prepared RGBA differ");
for (const [i, { rows }] of models.slice(0, 2).entries())
  assert.deepEqual(
    frames[1 - i].rows.map((row) => row.slice(9, 38)),
    rows,
  );
console.log(
  "All 26 frames match the prepared pixels. Both original views, outlines, padding and planted feet verified.",
);
if (!process.argv.includes("--candidate")) check(file);
