import { SUN } from "../../../src/core/sunlight.ts";
import { shadow } from "./lighting.mjs";
import { pixels, width } from "./pixels.mjs";

const columns = 48;
const rows = 100;
const floorTop = 160;
const floorEnd = 240;

const head = [
  "................KKKK........",
  "..................K4K.......",
  "..................K3K.......",
  ".........KKKKKKKKKK32K......",
  "......KKK55554443K332K......",
  "....KKK44455544333132K......",
  "...KK44555511144331322K.....",
  "...K4455551144433333322K....",
  "....KK454114441355543322K...",
  "...K444115554411555543322K..",
  ".KK444115554413333554321KKKK",
  "K44444155544111331134332122K",
  "K43311454441151333313322KKK.",
  ".KKKK44443115513333333222KK.",
  "...K44443335551333133322K...",
  ".KK444315111151111143322KK..",
  "K444331155555554444412222K..",
  "K222K33151111551111412KKKK..",
  ".K22K551544455543334133KK...",
  "..KKK521544455543334123K....",
  "....K525555555444444423K....",
  "....K525555555544444423K....",
  "....KKKK555555554443KKK.....",
  ".......KK5555444433KK.......",
  ".........KK444433KK.........",
  "..........KK2222KK..........",
];
const body = [
  "....KKK2KKKK2KKK....",
  "...KK5522222244KK...",
  "..KK5551444414444KK.",
  ".KK55111544511144KK.",
  ".K5555415554144444K.",
  "...1542155541343K...",
  "...1542155541343K...",
  "...1542155541343K...",
  "...1542155541343K...",
  "...1542155541343K...",
  "...1542155541343K...",
  "...1542155541343K...",
  "...1542155541343K...",
  "...1542155441343K...",
  "...1442154441333K...",
  "...1442154441333K...",
  "...1442111111332K...",
  "...1332111111222K...",
  "...KKKK322223KKKK...",
  "...K443322223322K...",
  "...K444332233322K...",
  "...K444332233332K...",
  "...K44431KK13332K...",
  "...K44431KK13332K...",
  "...K44431KK13332K...",
  "...K44431KK13332K...",
  "...K44431KK13332K...",
  "...K44431KK13332K...",
  "...K44431KK13332K...",
  "...K2222K..K2222K...",
  "..K44332K..K33322K..",
  "..K44332K..K33322K..",
  "..K44332K..K33322K..",
  "..K44332K..K33322K..",
  "..K44332K..K33322K..",
  "..K44332K..K33322K..",
  ".KKKKKKKK..KKKKKKKK.",
  ".K555444K..K444333K.",
  ".K444333K..K333222K.",
  ".KKKKKKKK..KKKKKKKK.",
  "..K35553K..K34443K..",
  "..K33333K..K33333K..",
  ".K355533K..K334443K.",
  "K4444433K..K3333322K",
  "K2222222K..K2222222K",
  ".KKKKKKKK..KKKKKKKK.",
];
const book = [
  "KKKK............KKKK",
  "K666KKKK....KKKK555K",
  "K3336666KKKK5555222K",
  "K333333366662222222K",
  "K33333332K122222222K",
  "K33353332K122224222K",
  "K33555332K122244422K",
  "K33353332K122224222K",
  "K33333332K122222222K",
  "K33333332K122222222K",
  "K22233332K122222111K",
  "KKKK22232K122211KKKK",
  "....KKKK2K11KKKK....",
  "........KKKK........",
];
const readingArm = [
  "....K551..",
  "...K5541..",
  "..K5541...",
  "..K5541...",
  "..K554....",
  ".K5544....",
  ".K5544....",
  ".K5544....",
  ".K5544KKK.",
  ".K5441555K",
  ".K4441222K",
  ".K3441555K",
  ".K3331KKK.",
  "..KKKK....",
];
const flipped = (lines) => lines.map((line) => [...line].reverse().join(""));
const shaded = (lines) => lines.map((line) => line.replace(/[3-6]/g, (key) => key - 1));

function course(inset, w, edge, fill, end) {
  return ".".repeat(inset) + edge + fill.repeat(w - 2 * inset - 2) + end + ".".repeat(inset);
}
function framed(row, plate) {
  const left = (row.length - plate.length) / 2;
  return row.slice(0, left) + plate + row.slice(left + plate.length);
}
function plinth(w) {
  const face = "K" + course(0, w - 4, "e", "c", "b") + "K";
  const plate = [
    "aaaaaaaaaaaaaaaa",
    "azzzzzzzzzzzzzya",
    "azyyyyyyyyyyyyxa",
    "azyyyyyyyyyyyyxa",
    "azyyyyyyyyyyyyxa",
    "ayxxxxxxxxxxxxxa",
    "aaaaaaaaaaaaaaaa",
  ];
  return [
    course(3, w, "K", "K", "K"),
    course(2, w, "K", "d", "K"),
    course(2, w, "K", "d", "K"),
    course(1, w, "K", "d", "K"),
    course(1, w, "K", "d", "K"),
    course(0, w, "K", "e", "K"),
    course(0, w, "K", "f", "K"),
    course(0, w, "K", "c", "K"),
    course(0, w, "K", "a", "K"),
    ...Array(2).fill("." + face + "."),
    ...plate.map((line) => "." + framed(face, line) + "."),
    "." + face + ".",
    course(0, w, "K", "a", "K"),
    course(0, w, "K", "f", "K"),
    course(0, w, "K", "d", "K"),
    course(0, w, "K", "c", "K"),
    course(0, w, "K", "b", "K"),
    course(0, w, "K", "K", "K"),
  ];
}

const marble = {
  K: 0x17131b,
  1: 0x4b414c,
  2: 0x786b70,
  3: 0xa5958c,
  4: 0xcfbca2,
  5: 0xecd9b4,
  6: 0xfff8df,
};
const basalt = { a: 0x100f1c, b: 0x252029, c: 0x38323a, d: 0x4b414c, e: 0x83502d, f: 0xd79245 };
const plate = { x: 0x8c5028, y: 0xd8933f, z: 0xffd884 };

const left = 406,
  top = 112,
  from = 6,
  to = 41,
  base = 97;
const palette = { ...marble, ...basalt, ...plate };
const parts = [
  [6, 72, plinth(36)],
  [15, 76, ["bbbbbbbb..bbbbbbbb"]],
  [14, 30, body],
  [10, 35, readingArm],
  [28, 35, shaded(flipped(readingArm))],
  [14, 35, book],
  [10, 43, readingArm.slice(8)],
  [28, 43, shaded(flipped(readingArm.slice(8)))],
  [10, 4, head],
];

function sculpt() {
  const cells = Array(columns * rows).fill(null);
  for (const [across, down, lines] of parts)
    lines.forEach((line, y) => {
      if (line.length !== lines[0].length) throw Error(`Uneven row ${down + y}: ${line}`);
      [...line].forEach((key, x) => {
        if (key === ".") return;
        if (!(key in palette)) throw Error(`No colour for ${key} in row ${down + y}`);
        cells[(down + y) * columns + columns - 1 - across - x] = palette[key];
      });
    });
  return cells;
}

function placed(room, unlit) {
  const cells = sculpt();
  const foot = top + base - 3;
  pixels.set(room);
  for (let y = foot; y < floorEnd; y++) {
    const up = Math.round((y - foot) / SUN.depth);
    const across = Math.round((y - foot) * (SUN.across / SUN.depth));
    const row = Math.min(base - 1 - up, rows - 1) * columns;
    const line = cells.slice(row, row + columns);
    const first = line.findIndex((color) => color !== null);
    const last = line.findLastIndex((color) => color !== null);
    for (let x = first; first >= 0 && x <= last; x++) {
      const floor = y * width + left + across + x;
      pixels[floor] = unlit[floor - floorTop * width];
    }
  }
  const middle = Math.round(left + (from + to) / 2);
  shadow(middle, top + base - 4, (to - from + 19) >> 1, 9, 0.91);
  shadow(middle, top + base - 2, (to - from + 9) >> 1, 5, 0.95);
  stamp(cells);
  return pixels.slice();
}

function stamp(cells) {
  cells.forEach((color, i) => {
    if (color !== null)
      pixels[(top + Math.floor(i / columns)) * width + left + (i % columns)] = color;
  });
}

export function founderStatue(room, unlit) {
  const dark = room.slice();
  dark.set(unlit, floorTop * width);
  pixels.fill(0);
  stamp(sculpt());
  const body = pixels.slice();
  return {
    body,
    lit: placed(room, unlit),
    unlit: placed(dark, unlit).subarray(floorTop * width, floorEnd * width),
  };
}
