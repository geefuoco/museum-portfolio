# Gallery visitor in Aseprite

The live gallery uses [visitor-four.aseprite](../../references/lamplight/sprites/visitor-four.aseprite). See [the current movement notes](visitor-four.md).

## Review

Run `npm run dev` and open [the walk viewer](../../references/lamplight/walk.html) at /references/lamplight/walk.html. Start at normal speed with Travel enabled. Switch off Travel, turn on Onion skin and use the arrow keys for frame review. Switching direction preserves the current footfall. The gallery recording is [here](../shots/visitor-four-gallery.webm).

There are four rows in order right, down, left and up. Each row begins with twelve idle cels, followed by eight walking cels. The cell is 48×80 with a floor anchor of (24, 76). Keep all four rows in phase, beginning with the anatomical right foot leading. Near and Far layer names describe drawing order. The renderer uses distance for the walk and the holds in src/core/stride.ts for idle. Keep the idle timings synchronized with Aseprite.

## Export

Save the document and run `node brain/tools/walk.mjs`. The exporter checks the eight tags, grid dimensions and every frame for content. It writes [the runtime sheet](../../src/render/walk.png) and [the 2× proof](../shots/station-walk.png). The browser tests check the silhouettes for one outline color, full opacity, isolated pixels and pinholes.

## Project MCP

The [Codex configuration](../../.codex/config.toml) registers `museum_aseprite` for this trusted project. The [server](../tools/aseprite/server.mjs) uses Node and runs [one fixed Lua editor](../tools/aseprite/editor.lua) through Steam Aseprite in batch mode. It translates Linux filenames with `wslpath` and passes WSL interop variables to the process. The tested installation is `/mnt/c/Program Files (x86)/Steam/steamapps/common/Aseprite/Aseprite.exe`. Set `ASEPRITE_BIN` in the MCP environment to select another executable.

The tools operate on saved documents in `references/lamplight/sprites/`. Save and close GUI edits before writing through MCP. Reopen the file afterward to see those edits. This connection has no access to unsaved GUI buffers. In an existing session that predates the project configuration, the tools may first appear in a new project session.

- `inspect_walk` with `{"name":"visitor-four","frame":73,"zoom":8,"matte":true}` returns a preview, palette, layers and timing. Use `"row":4` instead of a frame number for the complete rear view. Omit both to inspect the entire sheet.
- `paint_cels` takes a document name and an ordered list of edits. Each edit names a frame and layer. Use `fromFrame` to copy a cel or `clear` to replace it. Otherwise strokes modify its existing pixels. Palette indices start at 1. Index 0 erases. A run is a point `[x,y]` or an inclusive horizontal line `[x,y,endX]`. All edits in one request go through a temporary copy before replacing the source.
- `export_walk` writes a PNG beside the selected source. Use the gallery exporter above to update the app.
- `new_walk` creates a legacy 30×48 document with named layers, palette, frame count and duration. It refuses to overwrite an existing source.

Run `node brain/tools/aseprite/check.mjs` from the project root with WSL interop available. It opens a temporary copy of the visitor, verifies the exports against the saved documents and exercises the editing tools on a disposable test sprite. No npm package is needed for the server or the check.

The setup follows [Codex project MCP configuration](https://developers.openai.com/codex/mcp/), the [Aseprite CLI](https://www.aseprite.org/docs/cli/) and the [Aseprite image API](https://www.aseprite.org/api/image).
