import { region, grain, hash, tone } from "./materials.mjs";

const top = 150;
const boards = [0x935a2f, 0x9b6033, 0xa36737, 0xaa6e3c];
const boardWidth = 20,
  boardLength = 124;
const scale = (y) => 1 + (y - 244) / 540;
const across = (x, y) => (x - 320) / scale(y);
const depth = (y) => (y - 244) / (0.46 * scale(y));

function board(x, y) {
  const column = Math.floor(across(x, y) / boardWidth + 0.5);
  const stagger = hash(column, 7) * boardLength + (column & 1) * 58;
  return [column, Math.floor((depth(y) + stagger) / boardLength)];
}
function boardAt(x, y) {
  const [column, piece] = board(x, y);
  const [right] = board(x + 1, y);
  const [, below] = board(x, y + 1);
  const base = boards[Math.floor(hash(column * 5, piece * 3 + 11) * boards.length)];
  if (right !== column || below !== piece) return tone(base, 0.62, 0.57, 0.54);
  if (board(x - 1, y)[0] !== column) return tone(base, 1.1);
  const seed = column * 13 + piece * 5;
  const fibre = grain(across(x, y) / 1.2 + seed, depth(y) / 46 + seed);
  return fibre > 0.77 ? tone(base, 0.9) : fibre < 0.2 ? tone(base, 1.06) : base;
}

const rug = { x: 320, y: 224, across: 96, down: 42, rings: 13 };
const tan = 0xd3a468,
  clay = 0xb5723f,
  rust = 0x9c5a32;
const braids = [tan, tan, tan, tan, tan, tan, clay, rust, clay, tan, tan, clay, rust];
const rugRadius = (x, y) => Math.hypot((x - rug.x) / rug.across, (y - rug.y) / rug.down);
function rugAt(x, y) {
  const r = rugRadius(x, y);
  if (r > 1) {
    const cast = rugRadius(x, y - 2) <= 1;
    return cast ? tone(boardAt(x, y), 0.55) : null;
  }
  const ring = Math.floor(r * rug.rings);
  const out = Math.sign(y - rug.y) || 1;
  const color = braids[ring];
  if (rugRadius(x + Math.sign(x - rug.x), y + out) > 1) return 0x5a2f1b;
  if (Math.floor(rugRadius(x, y + out) * rug.rings) !== ring) return tone(color, 0.74, 0.7, 0.66);
  const turn = Math.atan2((y - rug.y) / rug.down, (x - rug.x) / rug.across);
  const strands = 6 * (2 * ring + 1);
  const strand = Math.floor((turn / Math.PI + 1) * strands + r * rug.rings);
  return strand % 2 ? color : tone(color, 0.92, 0.9, 0.88);
}

const runner = { inner: 172, fringe: 7, top: 222, bottom: 286 };
const cream = 0xc99a63,
  brick = 0xab5f3c,
  weave = 0x9c5336;
function runnerAt(x, y) {
  if (y < runner.top || y > runner.bottom) return null;
  const d = Math.abs(across(x, y)) - runner.inner;
  if (d < -runner.fringe) return null;
  if (d < 0) {
    if (y === runner.top || y === runner.bottom || y % 3 === 0) return tone(boardAt(x, y), 0.6);
    return y % 3 === 1 ? 0xdcbd88 : 0xc09a66;
  }
  const rim = Math.floor(Math.min(d, (y - runner.top) * 1.6, (runner.bottom - y) * 1.6));
  if (rim < 1) return 0x5a2a1b;
  if (rim === 5 || rim === 11) return cream;
  if (rim < 11) return (x + y) % 2 ? brick : 0xa35837;
  return (x + 2 * y) % 4 ? weave : 0x934c30;
}

export function floor() {
  region(0, top, 640, 360 - top, (x, y) => {
    const c = rugAt(x, y) ?? runnerAt(x, y) ?? boardAt(x, y);
    return y < 159 ? tone(c, 0.55 + (y - top) * 0.05) : c;
  });
}
