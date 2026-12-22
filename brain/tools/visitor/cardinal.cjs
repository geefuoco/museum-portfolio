// Four-direction visitor. Coordinates are on the approved D2 grid, before padding.
const { cell, drawing, merge, layers } = require("./cel.cjs");
const { headings, IDLE_HOLDS, CYCLE, SPEED, STEP } = require("../../../src/core/stride.ts");

function copy(d, art, start, end, layer, dy = 0, l = 0, r = 47) {
  for (let y = start; y <= end; y++)
    for (let x = l; x <= r; x++) d.dot(layer, x, y + dy, art[y + 4][x]);
}

function rest(view, i) {
  const d = drawing();
  const source = cell(view + ([6, 8].includes(i) ? 8 : i === 7 ? 16 : 0));
  // Inhale through the shoulders, then let the collar and head rise together.
  const shoulders = [1, 2, 3, 4, 10].includes(i) ? -1 : 0;
  const rise = [2, 3].includes(i) ? -1 : 0;
  copy(d, source, 0, 28, "Head", rise);
  copy(d, source, 29, 37, "Collar", shoulders);
  if (shoulders) copy(d, source, 38, 38, "Jacket", shoulders);
  copy(d, source, 38, 44, "Jacket");
  for (const [side, l, r] of [
    ["Left", 0, 23],
    ["Right", 24, 47],
  ]) {
    copy(d, source, 45, 61, side + " leg", 0, l, r);
    copy(d, source, 62, 71, side + " shoe", 0, l, r);
  }

  return d.planes;
}

// Contact, weight, passing, heel off, push, tuck, swing, reach. Second half of
// the cycle is the other foot.
const fall = [0, 1, 0, -1, 0, 1, 0, -1];
const centre = (a, b, step, total) => Math.round(a + ((b - a) * step) / total);

// One leg for the whole profile cycle: fixed thigh, shin and shoe. Only the
// joints turn. Coordinates are pixel edges, so the floor is the edge below row 71.
const BONE = 12.2;
const FLOOR = 72;
// Shoe outline from the heel's lower corner, with y up. It matches the D2 shoe.
const SHOE = [
  [0, 0],
  [12.4, 0],
  [13, 0.8],
  [13, 3],
  [10.4, 4.4],
  [8.2, 6],
  [1, 6],
  [0, 4],
];
const ANKLE = [4.6, 5.6];
// The toes stay down while the heel starts to rise.
const BALL = 8.5;
// pitch is positive with the heel up. pin holds a point of the sole on the floor,
// six columns farther back each drawing. air places the ankle during the swing.
const steps = [
  { pitch: -15, pin: [0, 30], hip: 0.6 },
  { pitch: 0, pin: [0, 24], hip: 0.5 },
  { pitch: 0, pin: [0, 18], hip: 0 },
  { pitch: 18, pin: [BALL, 12 + BALL], hip: -0.5, flat: true },
  { pitch: 39, pin: [12.6, 18], hip: 0.3 },
  { pitch: 50, air: [14.8, 61.2], hip: 0.3 },
  { pitch: 28, air: [22.6, 62], hip: 0 },
  { pitch: 0, air: [30.6, 64], hip: 0.5 },
];
function turn([x, y], degrees) {
  const r = (degrees * Math.PI) / 180;
  return [x * Math.cos(r) + y * Math.sin(r), x * Math.sin(r) - y * Math.cos(r)];
}
function pose(p) {
  const { pitch, pin, air, hip: sway, flat } = steps[p];
  const reach = turn(ANKLE, pitch);
  const from = pin && turn([pin[0], 0], pitch);
  const ankle = air ?? [pin[1] - from[0] + reach[0], FLOOR - from[1] + reach[1]];
  const hip = [24 + sway, 42.6 + fall[p]];
  const dx = ankle[0] - hip[0],
    dy = ankle[1] - hip[1],
    span = Math.hypot(dx, dy);
  if (span > 2 * BONE) throw Error(`Leg stretches at pose ${p}: ${span}`);
  const bend = Math.sqrt(BONE ** 2 - (span / 2) ** 2);
  const knee = [
    (hip[0] + ankle[0]) / 2 + (dy / span) * bend,
    (hip[1] + ankle[1]) / 2 - (dx / span) * bend,
  ];
  const heel = [ankle[0] - reach[0], ankle[1] - reach[1]];
  return { hip, knee, ankle, heel, pitch, toes: flat && pin[1] - pin[0] };
}
function inside(shape, x, y) {
  let hit = false;
  for (const [i, [ax, ay]] of shape.entries()) {
    const [bx, by] = shape.at(i - 1);
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}
// Fill a pixel when at least half of it is covered, then ink the inner edge.
function raster(covers) {
  const out = Array.from({ length: 80 }, () => Array(48).fill(false));
  for (let y = 36; y < 76; y++)
    for (let x = 0; x < 48; x++) {
      let n = 0;
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 6; i++) if (covers(x + (i + 0.5) / 6, y + (j + 0.5) / 6)) n++;
      out[y][x] = n >= 18;
    }
  // Drop single pixels that poke out of a knee, heel or toe.
  return out.map((row, y) =>
    row.map(
      (on, x) =>
        on && [out[y - 1]?.[x], out[y + 1]?.[x], row[x - 1], row[x + 1]].filter(Boolean).length > 1,
    ),
  );
}
const edge = (m, x, y) => !m[y - 1]?.[x] || !m[y + 1]?.[x] || !m[y][x - 1] || !m[y][x + 1];
function along([ax, ay], [bx, by], x, y) {
  const l = Math.hypot(bx - ax, by - ay),
    ux = (bx - ax) / l,
    uy = (by - ay) / l;
  return [(x - ax) * ux + (y - ay) * uy, (x - ax) * uy - (y - ay) * ux, l];
}
function profileLeg(d, p, near) {
  const side = near ? "Left" : "Right",
    leg = side + " leg",
    shoe = side + " shoe";
  const { hip, knee, ankle, heel, pitch, toes } = pose(p);
  // Shoe coordinates, with y up, for a point on the cel.
  const local = (x, y) => {
    if (toes && x - toes > BALL) return [x - toes, FLOOR - y];
    const [u, v] = turn([x - heel[0], heel[1] - y], -pitch);
    return [u, -v];
  };
  const level = Math.abs(ankle[0] - knee[0]) < 0.4 * (ankle[1] - knee[1]);
  const cloth = raster((x, y) => {
    const [t, w, l] = along(hip, knee, x, y);
    if (t >= -1 && t <= l && Math.abs(w) <= 4.5) return true;
    const [u, v, m] = along(knee, ankle, x, y);
    const end = level ? y <= ankle[1] - 0.4 : u <= m - 0.4;
    if (u >= 0 && end && Math.abs(v) <= 4.2) return true;
    return Math.hypot(x - knee[0], y - knee[1]) <= 4;
  });
  const sole = raster((x, y) => inside(SHOE, ...local(x, y)));
  for (let y = 36; y < 76; y++)
    for (let x = 0; x < 48; x++) {
      if (sole[y][x]) {
        const [u, v] = local(x + 0.5, y + 0.5);
        const lace = u > 5 && u < 9.7 && Math.abs(v - 4.5 + (u - 6) * 0.45) < 0.62;
        const c = edge(sole, x, y) ? 1 : v < 2 ? (near ? 15 : 8) : lace ? (near ? 9 : 10) : 14;
        d.dot(shoe, x, y, c);
      }
      if (!cloth[y][x]) continue;
      const [u, v, m] = along(knee, ankle, x + 0.5, y + 0.5);
      // A nearly upright shin keeps a level hem. A leaning one turns it square to the shin.
      const cuff = level ? ankle[1] - 0.4 - y - 0.5 : m - 0.4 - u;
      const hem = u > 4 && cuff < 4;
      if (hem) {
        const c = edge(cloth, x, y) || cuff > 3 || cuff < 1 ? 1 : near ? 13 : 11;
        d.dot(shoe, x, y, c);
        continue;
      }
      const [, w] = along(hip, knee, x + 0.5, y + 0.5);
      const back = u > 0 ? v : w;
      const crease = near && Math.abs(u) < 1 && back < 1;
      const c = edge(cloth, x, y) ? 1 : !near || back < -1.8 || crease ? 12 : 11;
      d.dot(leg, x, y, c);
    }
}

// Profile: arms swing from under the shoulder seam, elbows lead the cuffs.
// Far sleeve is in shade. The near one covers the jacket and the trouser seam.
const sleeve = [
  [21, 17, 13, 42],
  [21, 18, 15, 43],
  [22, 21, 21, 45],
  [23, 24, 27, 44],
  [24, 26, 31, 42],
  [24, 26, 30, 43],
  [23, 23, 25, 45],
  [22, 19, 17, 44],
];
function profileArm(d, p, near) {
  const side = near ? "Left" : "Right",
    arm = side + " sleeve",
    hand = side + " hand";
  let [shoulder, elbow, wrist, cuff] = sleeve[p];
  const offset = near ? 0 : 2;
  // Keep part of the far hand in view as it clears the front thigh.
  if (!near && (p === 3 || p === 6)) {
    elbow += 1;
    wrist += p === 3 ? 3 : 4;
  }
  const dy = fall[p],
    tilt = Math.sign(wrist - elbow);
  for (let y = 30; y <= cuff; y++) {
    const x =
      offset +
      (y <= 37 ? centre(shoulder, elbow, y - 31, 6) : centre(elbow, wrist, y - 37, cuff - 37));
    const w = y === 38 || (y === 39 && tilt >= 0) ? 4 : 3;
    d.band(arm, y + dy, x - w, x + 3, near ? 7 : 8);
    if (near) {
      if (y < 38) d.line(arm, y + dy, x - 2, x - 2 + (y > 34 ? 1 : 0), 8);
      if (y === 39 || y === 40) d.line(arm, y + dy, x - w + 1, x + (y === 39 ? 0 : 1), 8);
      if (y === 30) d.line(arm, y + dy, x - 2, x + 2, 7);
      if (y === 31) d.line(arm, y + dy, x + 1, x + 2, 8);
    }
    if (y === cuff) d.line(arm, y + dy, x - 3, x + 3);
  }
  const palm =
    tilt === 1
      ? "#ssss##/#sssss#/#sfsss#/.#fss#./..###.."
      : tilt === -1
        ? ".#ssss#/#ssssf#/#sssf#./#ssf#../.###..."
        : "#ssss#./#sssss#/#sfss#./#fsss#./.#sf#../..##...";
  d.stamp(
    hand,
    wrist + offset - 3 + tilt,
    cuff + dy + 1,
    near ? palm : palm.replaceAll("s", "f").replace("ffff", "ffss"),
  );
}

function profile(p) {
  const d = drawing(),
    source = cell(0),
    dy = fall[p];
  copy(d, source, 0, 28, "Head", dy);
  copy(d, source, 29, 29, "Collar", dy);
  for (let y = 30; y <= 44; y++) {
    const l = y < 34 ? 19 : 18;
    d.band("Jacket", y + dy, l, 28, y === 44 ? 1 : 7);
    if (y > 33 && y < 44) d.line("Jacket", y + dy, l + 1, l + 2, 8);
    copy(d, source, y, y, "Jacket", dy, 26, 31);
  }
  profileLeg(d, (p + 4) % 8, false);
  profileLeg(d, p, true);
  profileArm(d, (p + 4) % 8, false);
  profileArm(d, p, true);
  return d.planes;
}

// For the two depth views, each foot has its own ground track. The supporting
// shoe travels about three rows per drawing. Sling the other foot past it.
const tracks = [
  [75, 72, 69, 66, 64, 63, 66, 71],
  [64, 66, 69, 72, 75, 70, 66, 63],
];
function depthLeg(d, p, back, left) {
  const side = left ? "Left" : "Right",
    leg = side + " leg",
    shoe = side + " shoe";
  const sole = tracks[Number(back)][p],
    step = fall[p];
  const lifted = p === 5 || p === 6;
  const x = left ? 20 : 27;
  const lean = (left ? -1 : 1) * [0, 0, 0, 0, 0, 1, 1, 0][p];
  const bend = (back ? [52, 53, 54, 55, 56, 55, 52, 51] : [55, 56, 54, 53, 51, 51, 51, 53])[p];
  const cuff = sole - (back ? [5, 6, 6, 7, 9, 9, 8, 6] : [6, 6, 6, 6, 6, 6, 7, 7])[p];
  const dark = back ? p === 0 || p === 7 : p === 4 || p === 5;
  for (let y = 44 + step; y < cuff - 3; y++) {
    const outside = left ? -1 : 1;
    const centre = x + (y > bend ? lean : y >= bend - 2 && lifted ? outside : 0);
    const shade = dark ? 12 : 11;
    const narrow = !lifted && y === bend;
    const l = centre - (left ? 3 : 4) + (left && narrow ? 1 : 0),
      r = centre + (left ? 4 : 3) - (!left && narrow ? 1 : 0);
    d.band(leg, y, l, r, shade);
    const inner = left ? r - 1 : l + 1;
    d.dot(leg, inner, y, 12);
    if (y < 48 + step) d.line(leg, y, l + 1, r - 1, 12);
    if (y === bend || y === bend + 1) d.line(leg, y, l + (left ? 1 : 4), l + (left ? 2 : 5), 12);
    if (y < bend && y >= bend - 3) d.dot(leg, left ? r - 2 : l + 2, y, 12);
    if (dark && y >= 48 + step && y < bend) d.line(leg, y, l + 2, r - 2, 11);
  }
  const ankle = x - (left ? 1 : 0);
  for (let j = -3; j <= 0; j++)
    d.band(shoe, cuff + j, ankle - 3, ankle + 4, j === -3 || j === 0 ? 1 : dark ? 11 : 13);
  const foot = back
    ? [".#wwww#.", ".#wwww#.", "#wwwwww#", "#wwwwww#", "#++++++#", "########"]
    : [".#wTTw#.", ".#wwww#.", "#wwTTww#", "#wwwwww#", "#++++++#", "########"];
  if (back && (p === 4 || lifted)) {
    foot.splice(3, 1, "#++++++#", "#xxxxxx#", "#xxxxxx#", "#xxbbxx#");
  } else if (!back && (p === 0 || p === 7)) {
    foot.splice(5, 0, "#xxxxxx#");
  }
  const h = sole - cuff;
  while (foot.length < h) foot.splice(1, 0, foot[1]);
  while (foot.length > h) foot.splice(1, 1);
  d.stamp(shoe, ankle - 3, cuff + 1, foot.join("/"));
}

// Arms in the depth views travel into and out of the picture. Behind the body
// the palm shortens and the jacket occludes its inner edge. No lateral flapping.
function depthArm(d, p, back, left) {
  const near = back ? p < 2 || p === 7 : p >= 3 && p <= 5;
  const far = back ? p >= 3 && p <= 5 : p < 2 || p === 7;
  const dy = fall[p],
    cuff = (back ? [45, 45, 44, 42, 40, 41, 44, 45] : [40, 41, 44, 44, 43, 44, 45, 42])[p];
  const side = far ? "Right" : "Left";
  const arm = side + " sleeve",
    hand = side + " hand";
  const put = (k, x, y, c) => d.dot(k, left ? x : 47 - x, y + dy, c);
  const extent = near && !back && p === 4 ? 2 : near && !back ? 1 : 0;
  for (let y = 31; y <= cuff; y++) {
    const shift = centre(0, extent, Math.max(0, y - 37), cuff - 37);
    const l = (y <= 32 ? 15 : y <= 35 ? 14 : y <= 40 ? 13 : 14) + shift;
    const r = l + (y <= 35 ? 5 : near ? 6 : 5);
    for (let x = l; x <= r; x++) {
      const shade =
        x === r - 1 ||
        (y === 39 && x < r - 1) ||
        (y === 40 && x < r - 2) ||
        (far && y > 36 && x > l + 2);
      put(arm, x, y, x === l || x === r || y === cuff ? 1 : shade ? 8 : 7);
    }
  }
  const palm = far
    ? ["#ssf#", "#sff#", "#ff#.", ".##.."]
    : near
      ? ["#ssss#", "#sssf#", "#ssffs#", ".#ssf#.", "..###.."]
      : ["#sss#", "#sssf#", "#ssff#", "#ssf#.", ".###.."];
  palm.forEach((row, j) =>
    [...row].forEach((c, i) => put(hand, 14 + extent + i, cuff + 1 + j, ".#hHsf".indexOf(c))),
  );
}
function axial(p, back) {
  const d = drawing(),
    art = cell(back ? 6 : 2),
    dy = fall[p];
  copy(d, art, 0, 29, "Head", dy);
  copy(d, art, 30, 30, "Collar", dy);
  for (let y = 31; y <= 44; y++) {
    copy(d, art, y, y, "Jacket", dy, 18, 29);
    if (y > 33) {
      d.dot("Jacket", 18, y + dy, 1);
      d.dot("Jacket", 29, y + dy, 1);
    }
  }
  for (const left of [false, true]) {
    const phase = left ? p : (p + 4) % 8;
    depthLeg(d, phase, back, left);
    depthArm(d, phase, back, left);
  }
  // Shoulders follow the support foot, while the shoes keep their floor tracks.
  const shift = [0, -1, -1, 0, 0, 1, 1, 0][p];
  if (shift)
    for (const part of [
      "Head",
      "Collar",
      "Jacket",
      "Left sleeve",
      "Left hand",
      "Right sleeve",
      "Right hand",
    ]) {
      for (const row of d.planes[part]) {
        if (shift < 0) {
          row.shift();
          row.push(0);
        } else {
          row.pop();
          row.unshift(0);
        }
      }
    }
  return d.planes;
}

// Close single-pixel voids at overlapping seams. Ink the exposed stair steps on
// their own layers, leaving the interior highlights and the D2 face alone.
function finish(planes) {
  const image = merge(planes);
  for (let y = 33; y < 80; y++)
    for (let x = 0; x < 48; x++) {
      const c = image[y][x];
      const adjacent = [
        image[y - 1][x],
        image[y + 1]?.[x],
        image[y][x - 1],
        image[y][x + 1],
      ].filter(Boolean).length;
      if (!c && adjacent === 4) planes.Pelvis[y][x] = 1;
      if (c > 1 && adjacent !== 4) planes[layers.findLast((k) => planes[k][y][x])][y][x] = 1;
    }
  return planes;
}
function walk(view, phase) {
  // At first contact it is the visitor's right foot in all four views.
  const p = view === 4 || view === 6 ? (phase + 4) % 8 : phase;
  if (view === 2 || view === 6) return finish(axial(p, view === 6));
  const planes = profile(p);
  if (view === 4) {
    for (const layer of Object.values(planes)) for (const row of layer) row.reverse();
    // The left view has its own tuft. Its hair otherwise mirrors the right view.
    const d = drawing();
    copy(d, cell(4), 0, 28, "Head", fall[p]);
    planes.Head = d.planes.Head;
  }
  return finish(planes);
}

const frames = headings.flatMap((_, row) => [
  ...IDLE_HOLDS.map((_, i) => rest(2 * row, i)),
  ...Array.from({ length: CYCLE }, (_, i) => walk(2 * row, i)),
]);
const holds = [...IDLE_HOLDS, ...Array(CYCLE).fill(Math.round((2000 * STEP) / CYCLE / SPEED))];
module.exports = { frames, holds, layers, headings, idles: IDLE_HOLDS.length };
