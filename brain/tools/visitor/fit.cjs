// Offline only. The PNG codec comes from the version pinned in package-lock.json.
const { PNG } = require("../../../node_modules/playwright-core/lib/utilsBundle.js");
const fs = require("node:fs");
const path = require("node:path");
const sprites = path.resolve(__dirname, "../../../references/lamplight/sprites");
let colors =
  "d9fce9 300e26 592f34 944b3a febf87 d66b46 fff1ce e09329 814027 f5e5cb b99f94 343d5c 231532 788ea3 762232 eaaa61"
    .split(" ")
    .map((c) => Buffer.from(c, "hex"));

// Maximize evidence for cell boundaries while penalizing pitch and position errors.
function grid(from, to, n, weights) {
  let step = (to - from) / n,
    dp = Array.from({ length: n + 1 }, () => ({}));
  dp[0][from] = [0];
  for (let i = 1; i <= n; i++) {
    let m = from + i * step,
      end = i === n ? to : Math.round(m + step * 0.85);
    for (let at = i === n ? to : Math.round(m - step * 0.85); at <= end; at++) {
      let best = -Infinity,
        last;
      for (let j = Math.max(from, Math.floor(at - 1.5 * step)); j <= at - 0.56 * step; j++) {
        let prev = dp[i - 1][j];
        if (!prev) continue;
        let value =
          prev[0] +
          Math.sqrt(weights[at] || 0) -
          (0.8 * ((at - j - step) / (step * 0.28)) ** 2 + 0.8 * ((at - m) / (step * 0.53)) ** 2);
        if (value > best) {
          last = j;
          best = value;
        }
      }
      if (last != null) dp[i][at] = [best, last];
    }
  }
  let arr = [to];
  for (let i = n; i >= 1; i--) arr.unshift(dp[i][arr[0]][1]);
  return arr;
}

function sampler(name) {
  const { data: d, width: W, height: H } = PNG.sync.read(fs.readFileSync(path.join(sprites, name)));
  let planes = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    let R = d[4 * i],
      G = d[4 * i + 1],
      B = d[4 * i + 2],
      best = Infinity;
    for (let k = 0; k < colors.length; k++) {
      let [r, g, b] = colors[k];
      let e = (R - r) ** 2 + 1.6 * (G - g) ** 2 + (B - b) ** 2;
      if (e < best) {
        best = e;
        planes[i] = k;
      }
    }
  }
  return function extract([l, t, R, B], height, width) {
    if (l < 1 || t < 1 || R > W || B > H) throw Error("Invalid crop");
    let wx = {},
      wy = {};
    for (let y = t; y < B; y++)
      for (let x = l; x < R; x++) {
        let i = y * W + x;
        for (let [key, q, dir] of [
          [wx, x, 1],
          [wy, y, W],
        ]) {
          let a = planes[i],
            b = planes[i - dir];
          if (a === b) continue;
          for (let j = -2; j <= 2; j++) {
            key[q + j] = (key[q + j] || 0) + [0.18, 0.64, 1, 0.64, 0.18][j];
          }
        }
      }
    let X = grid(l, R, width, wx),
      Y = grid(t, B, height, wy);
    const rows = [];
    for (let y = 0; y < height; y++) {
      let row = [];
      for (let x = 0; x < width; x++) {
        let scores = colors.map(() => 0);
        for (let v = Y[y]; v < Y[y + 1]; v++)
          for (let u = X[x]; u < X[x + 1]; u++) {
            let ax = (u + 0.5 - X[x]) / (X[x + 1] - X[x]),
              ay = (v + 0.5 - Y[y]) / (Y[y + 1] - Y[y]);
            scores[planes[v * W + u]] += 1 - 1.6 * ((ax - 0.5) ** 2 + (ay - 0.5) ** 2);
          }
        let k = scores.indexOf(Math.max(...scores));
        if (k === 9 && Y[y] < t + 0.33 * (B - t)) k = 6;
        row.push(k);
      }
      rows.push(row);
    }
    return { X, Y, rows, width, height };
  };
}
function firstPass() {
  const extract = sampler("visitor-d1-concept.png");
  return [
    extract([54, 105, 424, 1039], 72, 29),
    extract([466, 105, 835, 1035], 72, 29),
    extract([58, 1184, 432, 1739], 48, 32),
    extract([469, 1184, 834, 1739], 48, 32),
  ];
}
function corrections(raw, edited) {
  return raw.map(({ rows }, i) => {
    const runs = [];
    for (const [y, row] of edited[i].rows.entries())
      for (let x = 0; x < row.length; x++) {
        if (row[x] === rows[y][x]) continue;
        const left = x;
        while (row[x + 1] === row[left] && row[x + 1] !== rows[y][x + 1]) x++;
        runs.push([y, left, x, row[left]]);
      }
    return runs;
  });
}
function restore(raw, edits) {
  for (const [i, runs] of edits.entries())
    for (const [y, l, r, color] of runs) raw[i].rows[y].fill(color, l, r + 1);
  return raw;
}
module.exports = { sampler, firstPass, colors, PNG, sprites, restore, corrections };
