import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { AVATAR_FRONT, AVATAR_LEGEND } from "../../src/core/avatar-art.ts";
import { LAMPLIGHT_RAMPS } from "../../src/core/palette.ts";

const scale = Number(process.argv[2] ?? 24.6);
const blur = Number(process.argv[3] ?? 2);
const cells = AVATAR_FRONT.map((row) =>
  [...row].map((symbol) => {
    const material = AVATAR_LEGEND[symbol];
    if (!material) return null;
    const { r, g, b } = LAMPLIGHT_RAMPS[material.ramp][material.shade];
    return [r, g, b];
  }),
);
const browser = await chromium.launch();
const page = await browser.newPage();
const url = await page.evaluate(
  ({ cells, scale, blur }) => {
    const width = cells[0].length + 8;
    const height = cells.length + 6;
    const small = document.createElement("canvas");
    small.width = width;
    small.height = height;
    const s = small.getContext("2d");
    s.fillStyle = "#ff00ff";
    s.fillRect(0, 0, width, height);
    cells.forEach((row, y) =>
      row.forEach((c, x) => {
        if (c) {
          s.fillStyle = `rgb(${c})`;
          s.fillRect(x + 4, y + 3, 1, 1);
        }
      }),
    );
    const big = document.createElement("canvas");
    big.width = Math.round(width * scale);
    big.height = Math.round(height * scale);
    const b = big.getContext("2d");
    b.imageSmoothingEnabled = false;
    b.filter = `blur(${blur}px)`;
    b.drawImage(small, 0, 0, big.width, big.height);
    return big.toDataURL("image/jpeg", 0.8);
  },
  { cells, scale, blur },
);
await browser.close();
const fake = join(tmpdir(), "pixelize-selftest.jpg");
writeFileSync(fake, Buffer.from(url.split(",")[1], "base64"));
execFileSync(
  "node",
  [
    "brain/tools/pixelize.mjs",
    "zz-selftest",
    fake,
    "--keep",
    "skin,hair,jacket,cloth,marble,ink,velvet",
    "--bg",
    "#ff00ff",
    "--colours",
    "20",
  ],
  { stdio: "inherit" },
);
const source = readFileSync("src/core/traced/zz-selftest.ts", "utf8");
rmSync("src/core/traced/zz-selftest.ts");
rmSync("brain/shots/pixelize-zz-selftest.png");
const legend = Object.fromEntries(
  [...source.matchAll(/"(.)": \{ ramp: "(\w+)", shade: (\d) \}/g)].map((m) => [
    m[1],
    `${m[2]}${m[3]}`,
  ]),
);
const rows = [
  ...source
    .split("ROWS")[1]
    .split("];")[0]
    .matchAll(/"([^"]+)"/g),
].map((m) => m[1]);
let exact = 0;
let sameRamp = 0;
let total = 0;
AVATAR_FRONT.forEach((row, y) =>
  [...row].forEach((symbol, x) => {
    const want = AVATAR_LEGEND[symbol];
    const got = legend[rows[y]?.[x]] ?? "none";
    if (!want && got === "none") return;
    total += 1;
    const wantKey = want ? `${want.ramp}${want.shade}` : "none";
    if (wantKey === got) exact += 1;
    if ((want?.ramp ?? "none") === got.replace(/\d$/, "")) sameRamp += 1;
  }),
);
console.log(
  `recovered ${rows[0]?.length}x${rows.length} (want 21x40): exact ${exact}/${total}, same ramp ${sameRamp}/${total}`,
);
