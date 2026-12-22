import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { headings, CYCLE, IDLE_HOLDS, VISITOR_CELL, VISITOR_SCALE } from "../../src/core/stride.ts";

export function callAseprite(server, ...calls) {
  const requests = [
    {
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-06-18",
        clientInfo: { name: "museum-walk", version: "1.0" },
        capabilities: {},
      },
    },
    { method: "notifications/initialized" },
    { id: 2, method: "tools/list" },
    ...calls.map(([name, args], index) => ({
      id: 3 + index,
      method: "tools/call",
      params: { name, arguments: args },
    })),
  ];
  const input =
    requests.map((request) => JSON.stringify({ jsonrpc: "2.0", ...request })).join("\n") + "\n";
  const output = execFileSync(process.execPath, [join(server, "server.mjs")], {
    input,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  });
  const results = output
    .trim()
    .split("\n")
    .map((line, index) => {
      const response = JSON.parse(line);
      if (response.error) throw Error(response.error.message);
      assert.equal(response.id, index + 1);
      return response.result;
    });
  assert.equal(results[0].protocolVersion, "2025-06-18");
  assert.equal(results.length, calls.length + 2);
  return results.slice(2);
}

export function renderVisitor(server) {
  const [sheet, proof] = callAseprite(
    server,
    ["inspect_walk", { name: "visitor-four" }],
    ["inspect_walk", { name: "visitor-four", matte: true, zoom: VISITOR_SCALE }],
  );
  const columns = CYCLE + IDLE_HOLDS.length;
  const width = columns * VISITOR_CELL.width;
  const height = headings.length * VISITOR_CELL.height;
  function image(result, scale) {
    const info = result.content[0].text;
    if (result.isError) throw Error(info);
    const meta = JSON.parse(info);
    assert.equal(meta.frames, columns * headings.length);
    assert.equal(meta.columns, columns);
    if (meta.emptyFrames) throw Error("Blank Aseprite frames: " + meta.emptyFrames.join(", "));
    for (const [row, name] of headings.entries()) {
      const start = row * columns;
      const first = start + IDLE_HOLDS.length + 1;
      assert.deepEqual(meta.milliseconds.slice(start, first - 1), IDLE_HOLDS);
      assert.deepEqual(
        meta.tags.find((tag) => tag.name === name + " idle"),
        { name: name + " idle", first: start + 1, last: first - 1 },
      );
      const tag = meta.tags.find((tag) => tag.name === name);
      assert.deepEqual(tag, { name, first, last: first + CYCLE - 1 }, "Check walk tag " + name);
    }
    const bytes = Buffer.from(result.content[1].data, "base64");
    assert.equal(bytes.readUInt32BE(16), width * scale);
    assert.equal(bytes.readUInt32BE(20), height * scale);
    return bytes;
  }
  return { sheet: image(sheet, 1), proof: image(proof, VISITOR_SCALE) };
}

if (import.meta.main) {
  const root = resolve(import.meta.dirname, "../..");
  const { sheet, proof } = renderVisitor(join(import.meta.dirname, "aseprite"));
  writeFileSync(join(root, "src/render/walk.png"), sheet);
  writeFileSync(join(root, "brain/shots/station-walk.png"), proof);
  console.log(
    "Exported visitor-four.aseprite for",
    headings.length,
    "directions and",
    CYCLE,
    "poses per walk.",
  );
}
