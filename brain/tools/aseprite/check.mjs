import assert from "node:assert/strict";
import { callAseprite, renderVisitor } from "../walk.mjs";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
const dir = mkdtempSync(join(tmpdir(), "museum-ase-check-"));
try {
  const server = join(dir, "brain/tools/aseprite");
  const sprites = join(dir, "references/lamplight/sprites");
  const actual = resolve(import.meta.dirname, "../../../references/lamplight/sprites");
  mkdirSync(server, { recursive: true });
  mkdirSync(sprites, { recursive: true });
  for (const file of ["editor.lua", "server.mjs"])
    copyFileSync(join(import.meta.dirname, file), join(server, file));
  const run = (...calls) => callAseprite(server, ...calls);
  copyFileSync(join(actual, "visitor-four.aseprite"), join(sprites, "visitor-four.aseprite"));
  const { sheet, proof } = renderVisitor(server);
  assert.deepEqual(
    sheet,
    readFileSync(resolve(import.meta.dirname, "../../../src/render/walk.png")),
    "Rebuild the visitor with node brain/tools/walk.mjs",
  );
  assert.deepEqual(
    proof,
    readFileSync(resolve(import.meta.dirname, "../../shots/station-walk.png")),
    "Rebuild the pose sheet with node brain/tools/walk.mjs",
  );
  const walk = { name: "visitor-four" };
  const [info, strip] = run(["inspect_walk", walk], ["export_walk", walk]);
  assert.ok(!info.isError, info.content[0].text);
  assert.ok(!strip.isError, strip.content[0].text);
  const meta = JSON.parse(info.content[0].text);
  assert.equal(meta.frames, 80);
  assert.equal(meta.layers.length, 12);
  const png = readFileSync(join(sprites, "visitor-four.png"));
  assert.deepEqual(Buffer.from(info.content[1].data, "base64"), png);
  const blank = { name: "proof", frames: 2, milliseconds: 80, layers: ["Ink"], colors: ["ffccaa"] };
  const cel = { layer: "Ink", frame: 1, strokes: [{ color: 1, runs: [[4, 5, 7]] }] };
  const [created, filled, lastRow, grid] = run(
    ["new_walk", { ...blank, name: "grid", frames: 88, columns: 11 }],
    ["paint_cels", { name: "grid", edits: [{ ...cel, frame: 88 }] }],
    ["inspect_walk", { name: "grid", row: 8 }],
    ["export_walk", { name: "grid" }],
  );
  for (const result of [created, filled, lastRow, grid])
    assert.ok(!result.isError, result.content[0].text);
  const gridMeta = JSON.parse(grid.content[0].text);
  assert.equal(gridMeta.tags.length, 8);
  assert.deepEqual(
    gridMeta.emptyFrames,
    Array.from({ length: 87 }, (_, i) => i + 1),
  );
  assert.deepEqual(gridMeta.tags[0], { name: "right", first: 2, last: 9 });
  assert.deepEqual(gridMeta.tags[7], { name: "up-right", first: 79, last: 86 });
  const gridImage = readFileSync(join(sprites, "grid.png"));
  assert.equal(gridImage.readUInt32BE(16), 330);
  assert.equal(gridImage.readUInt32BE(20), 384);
  assert.equal(Buffer.from(lastRow.content[1].data, "base64").readUInt32BE(20), 48);
  const [fresh, duplicate, ink, first, second] = run(
    ["new_walk", blank],
    ["new_walk", blank],
    [
      "paint_cels",
      { name: blank.name, edits: [cel, { layer: "Ink", frame: 2, fromFrame: 1, dx: 1 }] },
    ],
    ["inspect_walk", { name: blank.name, frame: 1 }],
    ["inspect_walk", { name: blank.name, frame: 2 }],
  );
  assert.ok(!fresh.isError, fresh.content[0].text);
  assert.ok(duplicate.isError);
  assert.ok(!ink.isError, ink.content[0].text);
  assert.notEqual(first.content[1].data, second.content[1].data);
  const hash = () =>
    createHash("sha256")
      .update(readFileSync(join(sprites, "proof.aseprite")))
      .digest("hex");
  const original = hash();
  const errors = run(
    [
      "paint_cels",
      {
        name: blank.name,
        edits: [
          { layer: "Ink", frame: 1, clear: true },
          { ...cel, strokes: [{ color: 1, runs: [[29, 3, 30]] }] },
        ],
      },
    ],
    ["inspect_walk", { name: "../visitor-four" }],
  );
  assert.ok(errors.every((result) => result.isError));
  assert.equal(hash(), original);
  console.log(
    "Aseprite",
    meta.version,
    "passed the walk round trip, cel edits and rejected edit checks.",
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
