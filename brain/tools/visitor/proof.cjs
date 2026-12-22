// Render D2 in a browser-only copy of the station. No production assets are replaced.
const { chromium } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const out = path.resolve(__dirname, "../../shots");
function adapt(src) {
  function replace(needle, value) {
    let next = src.replaceAll(needle, value);
    if (src === next) throw Error("Review station renderer change at " + needle);
    src = next;
  }
  replace(/new URL[(].*walk[.]png.*[)][.]href/g, '"/references/lamplight/sprites/visitor-d2.png"');
  replace(
    /drawVisitor\(sprite, [^;]+;/g,
    "sprite.drawImage(sheet, (frame%8)*48, Math.floor(frame/8)*80, 48,80,-48,-152,96,160);",
  );
  return src;
}
async function main() {
  const { createServer } = await import("vite");
  const vite = await createServer({
    server: { host: "127.0.0.1", port: 0, hmr: false },
    logLevel: "error",
  });
  let browser;
  try {
    await vite.listen();
    browser = await chromium.launch();
    const page = await browser.newPage();
    await page.route("**/src/render/station.ts*", async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: adapt(await response.text()) });
    });
    await page.goto(vite.resolvedUrls.local[0] + "src/render/station-gallery.png");
    const output = await page.evaluate(async () => {
      const { stationRenderer } = await import("/src/render/station.ts");
      function make(w, h, bg) {
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const c = canvas.getContext("2d");
        c.imageSmoothingEnabled = false;
        if (bg) {
          c.fillStyle = bg;
          c.fillRect(0, 0, w, h);
        }
        return c;
      }
      const pic = new Image();
      pic.src = "/references/lamplight/sprites/visitor-d2.png";
      await pic.decode();
      const scene = make(1280, 720),
        draw = await stationRenderer(scene.canvas);
      const room = make(8 * 176, 3 * 208),
        painting = make(512, 352);
      const light = make(8 * 176, 208),
        proof = make(720, 424, "#211922"),
        detail = make(800, 640, "#d9fce9");
      const eyes = make(5 * 152, 3 * 128, "#d9fce9");
      for (let f = 0; f < 26; f++) {
        const col = f % 8,
          row = Math.floor(f / 8);
        if (f < 24) {
          draw({ x: 320, y: 224 }, "right", f, 0, true);
          room.drawImage(scene.canvas, 552, 280, 176, 208, col * 176, row * 208, 176, 208);
          if (col < 5)
            eyes.drawImage(pic, 48 * col + 5, 80 * row + 2, 38, 32, col * 152, row * 128, 152, 128);
          if (f < 8) {
            const x = f % 4,
              y = Math.floor(f / 4);
            proof.drawImage(scene.canvas, 552, 280, 176, 208, 180 * x + 2, 212 * y + 2, 176, 208);
            detail.drawImage(pic, col * 48, 0, 48, 80, x * 200 + 4, y * 320, 192, 320);
            draw({ x: 175, y: 190 }, "right", f, 0, true);
            light.drawImage(scene.canvas, 262, 212, 176, 208, col * 176, 0, 176, 208);
          }
        } else {
          draw({ x: 267, y: 194 }, "up-left", f, 0, true);
          painting.drawImage(scene.canvas, 358, 76, 256, 352, col * 256, 0, 256, 352);
        }
      }
      return Object.fromEntries(
        Object.entries({ room, light, painting, proof, detail, eyes }).map(([name, c]) => [
          name,
          c.canvas.toDataURL().split(",")[1],
        ]),
      );
    });
    for (const [name, data] of Object.entries(output)) {
      const dest = path.join(out, "visitor-d2-" + name + ".png");
      fs.writeFileSync(dest, Buffer.from(data, "base64"));
      console.log(dest);
    }
  } finally {
    await browser?.close();
    await vite.close();
  }
}
exports.adapt = adapt;
if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
