import { execFileSync } from "node:child_process";
import {
  constants,
  existsSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
  rmSync,
  lstatSync,
  renameSync,
  unlinkSync,
  linkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";

const folder = resolve(import.meta.dirname, "../../../references/lamplight/sprites");
const binary =
  process.env.ASEPRITE_BIN ??
  "/mnt/c/Program Files (x86)/Steam/steamapps/common/Aseprite/Aseprite.exe";
const winPath = (path) =>
  binary.toLowerCase().endsWith(".exe")
    ? execFileSync("wslpath", ["-w", path], { encoding: "utf8" }).trim()
    : path;
const object = (properties, required = Object.keys(properties)) => ({
  type: "object",
  properties,
  required,
  additionalProperties: false,
});
const array = (items, maxItems, minItems = 1) => ({ type: "array", items, minItems, maxItems });
const integer = (minimum, maximum) => ({ type: "integer", minimum, maximum });
const name = { type: "string", pattern: "^[a-z][a-z0-9-]{0,47}$" };
const layer = { type: "string", minLength: 1, maxLength: 48 };
const frame = integer(1, 88);
const offset = integer(-48, 48);
const stroke = object({ color: integer(0, 255), runs: array(array(integer(0, 79), 3, 2), 512) });
const edit = object(
  {
    frame,
    layer,
    fromFrame: frame,
    clear: { type: "boolean" },
    dx: offset,
    dy: offset,
    strokes: array(stroke, 256),
  },
  ["frame", "layer"],
);
const tools = [
  {
    name: "new_walk",
    description:
      "Create a new 30×48 RGBA animation. An 88-frame sheet has eight tagged directions, each with idle, eight walk poses, blink and relaxed. Shorter animations export as a strip. Layers run bottom to top. Supply RRGGBB colors starting at index 1. Index 0 erases.",
    inputSchema: object(
      {
        name,
        layers: array(layer, 16),
        colors: array({ type: "string", pattern: "^[0-9a-fA-F]{6}$" }, 255),
        frames: frame,
        columns: integer(11, 11),
        milliseconds: integer(10, 3000),
      },
      ["name", "layers", "colors", "frames", "milliseconds"],
    ),
  },
  {
    name: "paint_cels",
    description:
      "Paint individual Aseprite cels in order. For each edit keep the current cel, clear it, or copy fromFrame on that layer. Optionally offset by dx,dy. Paint palette strokes as [x,y] points or [x,y,endX] inclusive horizontal runs. Frame numbers start at 1. Coordinates start at (0,0) in the canvas. Close unsaved GUI edits first.",
    inputSchema: object({ name, edits: array(edit, 2048) }),
  },
  {
    name: "inspect_walk",
    description:
      "Return metadata, palette, and a nearest-neighbor preview of a single frame, a row (1–8) or the whole sheet.",
    inputSchema: object(
      { name, frame, row: integer(1, 8), zoom: integer(1, 12), matte: { type: "boolean" } },
      ["name"],
    ),
  },
  {
    name: "export_walk",
    description:
      "Render a transparent sheet next to the document. The 48×80 visitor exports as 20 columns by 4 rows. The 88-frame layout exports as 11 columns by 8 rows. Shorter animations export as a strip. Replaces the corresponding PNG.",
    inputSchema: object({ name }),
  },
];
function validate(schema, value, key = "arguments") {
  const fail = () => {
    throw Error("Invalid " + key);
  };
  if (schema.type === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value)) fail();
    for (const field of schema.required)
      if (!Object.hasOwn(value, field)) throw Error("Missing " + key + "." + field);
    for (const [field, item] of Object.entries(value)) {
      if (!Object.hasOwn(schema.properties, field)) fail();
      validate(schema.properties[field], item, key + "." + field);
    }
  } else if (schema.type === "array") {
    if (!Array.isArray(value) || value.length < schema.minItems || value.length > schema.maxItems)
      fail();
    value.forEach((item, index) => validate(schema.items, item, key + "[" + index + "]"));
  } else if (schema.type === "integer") {
    if (!Number.isInteger(value) || value < schema.minimum || value > schema.maximum) fail();
  } else if (
    typeof value !== schema.type ||
    value.length < schema.minLength ||
    value.length > schema.maxLength ||
    (schema.pattern && !new RegExp(schema.pattern).test(value))
  )
    fail();
}
function invoke(tool, args) {
  validate(tool.inputSchema, args);
  const filename = join(folder, args.name + ".aseprite");
  const create = tool.name === "new_walk";
  const modify = create || tool.name === "paint_cels";
  if (!lstatSync(folder).isDirectory()) throw Error("Missing sprite folder");
  if (create && existsSync(filename)) throw Error("Document already exists");
  const dir = mkdtempSync(join(tmpdir(), "museum-ase-"));
  try {
    const source = join(dir, "work.aseprite");
    let original;
    if (!create) {
      if (!lstatSync(filename).isFile()) throw Error("Expected a regular sprite file");
      original = readFileSync(filename);
      writeFileSync(source, original);
    }
    writeFileSync(join(dir, "job.json"), JSON.stringify({ tool: tool.name, ...args }));
    const result = execFileSync(
      binary,
      [
        "--batch",
        "--script-param",
        "dir=" + winPath(dir),
        "--script",
        winPath(join(import.meta.dirname, "editor.lua")),
      ],
      { encoding: "utf8", timeout: 25000, windowsHide: true },
    );
    const line = result.split(/\r?\n/).find((s) => s.startsWith("MUSEUM "));
    if (!line) throw Error("Aseprite did not confirm the edit. " + result.slice(-600));
    const meta = JSON.parse(line.slice(7));
    if (meta.error) throw Error(meta.error);
    const dest = modify ? filename : join(folder, args.name + ".png");
    if (tool.name !== "inspect_walk") {
      const staging = dest + ".pending";
      copyFileSync(modify ? source : join(dir, "strip.png"), staging, constants.COPYFILE_EXCL);
      try {
        if (create) linkSync(staging, dest);
        else {
          if (!original.equals(readFileSync(filename)))
            throw Error("Document changed during edit. Inspect again.");
          renameSync(staging, dest);
        }
      } finally {
        if (existsSync(staging)) unlinkSync(staging);
      }
    }
    const content = [
      {
        type: "text",
        text: JSON.stringify({ file: tool.name === "export_walk" ? dest : filename, ...meta }),
      },
    ];
    if (existsSync(join(dir, "preview.png")))
      content.push({
        type: "image",
        mimeType: "image/png",
        data: readFileSync(join(dir, "preview.png"), "base64"),
      });
    return { content };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const versions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
function answer({ method, params, id }) {
  const send = (fields) =>
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, ...fields }) + "\n");
  const ok = (result) => send({ result });
  if (id === undefined) return;
  if (method === "initialize")
    return ok({
      protocolVersion: versions.includes(params?.protocolVersion)
        ? params.protocolVersion
        : versions[0],
      capabilities: { tools: {} },
      serverInfo: { name: "museum-aseprite", version: "1.0.0" },
    });
  if (method === "ping") return ok({});
  if (method === "tools/list") return ok({ tools });
  if (method !== "tools/call") return send({ error: { code: -32601, message: "Unknown method" } });
  const tool = tools.find((t) => t.name === params?.name);
  if (!tool) return send({ error: { code: -32602, message: "Unknown tool" } });
  try {
    ok(invoke(tool, params.arguments));
  } catch (error) {
    ok({ isError: true, content: [{ type: "text", text: error.message }] });
  }
}
for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  try {
    answer(JSON.parse(line));
  } catch {
    process.stdout.write(
      '{"jsonrpc":"2.0","id":null,"error":{"code":-32700,"message":"Invalid JSON"}}\n',
    );
  }
}
