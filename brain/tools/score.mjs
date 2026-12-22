import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const usage = `usage: node brain/tools/score.mjs <shot.png> <refX,refY,refW,refH> <oursX,oursY,oursW,oursH> [reference]
  ref box: pixels in the reference image (default references/STYLE-REF.jpeg, 1344x756).
  ours box: native pixels (640x360) in the shot (a 1280x720 canvas screenshot from tools/shoot.sh).
  Both crops are scaled to the ours box size. Prints SSIM on lightness (1 = identical structure),
  mean colour difference (0-255) and the best alignment offset searched within 4px.`;

const [shotPath, refArg, oursArg, referencePath = "references/STYLE-REF.jpeg"] =
  process.argv.slice(2);
if (!shotPath || !refArg || !oursArg) {
  console.error(usage);
  process.exit(1);
}
const refBox = refArg.split(",").map(Number);
const oursBox = oursArg.split(",").map(Number);
const url = (path) =>
  `data:image/${path.endsWith(".png") ? "png" : "jpeg"};base64,${readFileSync(path).toString("base64")}`;

const browser = await chromium.launch();
const page = await browser.newPage();
const result = await page.evaluate(
  async ({ shot, reference, refBox, oursBox }) => {
    const load = (src) =>
      new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.src = src;
      });
    const pad = 4;
    const [w, h] = [oursBox[2], oursBox[3]];
    const crop = (image, [x, y, cw, ch], outW, outH) => {
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(image, x, y, cw, ch, 0, 0, outW, outH);
      return context.getImageData(0, 0, outW, outH).data;
    };
    const shotImage = await load(shot);
    const sx = shotImage.naturalWidth / 640;
    const ours = crop(
      shotImage,
      oursBox.map((v) => v * sx),
      w,
      h,
    );
    const refImage = await load(reference);
    const scaleX = refBox[2] / w;
    const scaleY = refBox[3] / h;
    const refPadded = crop(
      refImage,
      [
        refBox[0] - pad * scaleX,
        refBox[1] - pad * scaleY,
        refBox[2] + 2 * pad * scaleX,
        refBox[3] + 2 * pad * scaleY,
      ],
      w + 2 * pad,
      h + 2 * pad,
    );
    const lum = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    let best = { ssim: -1 };
    for (let dy = -pad; dy <= pad; dy += 1) {
      for (let dx = -pad; dx <= pad; dx += 1) {
        let ma = 0,
          mb = 0,
          n = w * h,
          colour = 0;
        const a = new Float64Array(n);
        const b = new Float64Array(n);
        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            const i = (y * w + x) * 4;
            const j = ((y + pad + dy) * (w + 2 * pad) + (x + pad + dx)) * 4;
            a[y * w + x] = lum(ours, i);
            b[y * w + x] = lum(refPadded, j);
            colour +=
              (Math.abs(ours[i] - refPadded[j]) +
                Math.abs(ours[i + 1] - refPadded[j + 1]) +
                Math.abs(ours[i + 2] - refPadded[j + 2])) /
              3;
            ma += a[y * w + x];
            mb += b[y * w + x];
          }
        }
        ma /= n;
        mb /= n;
        let va = 0,
          vb = 0,
          cov = 0;
        for (let k = 0; k < n; k += 1) {
          va += (a[k] - ma) ** 2;
          vb += (b[k] - mb) ** 2;
          cov += (a[k] - ma) * (b[k] - mb);
        }
        va /= n - 1;
        vb /= n - 1;
        cov /= n - 1;
        const c1 = (0.01 * 255) ** 2;
        const c2 = (0.03 * 255) ** 2;
        const ssim =
          ((2 * ma * mb + c1) * (2 * cov + c2)) / ((ma * ma + mb * mb + c1) * (va + vb + c2));
        if (ssim > best.ssim) best = { ssim, colour: colour / n, dx, dy };
      }
    }
    return best;
  },
  { shot: url(shotPath), reference: url(referencePath), refBox, oursBox },
);
await browser.close();
console.log(
  `SSIM ${result.ssim.toFixed(3)} (1 = same structure) | mean colour difference ${result.colour.toFixed(1)} | best offset ${result.dx},${result.dy}`,
);
