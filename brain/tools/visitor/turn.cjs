const { sampler, restore } = require("./fit.cjs");
const right = (rows, x) =>
  rows.map((line) =>
    Array(x)
      .fill(0)
      .concat(line, Array(48 - line.length - x).fill(0)),
  );
const opposite = (pose) => pose.map((row) => row.toReversed());
function rawViews([se, e]) {
  const fit = sampler("visitor-d2-concept.png");
  return [
    e,
    se,
    fit([125, 52, 463, 960], 72, 28),
    fit([586, 52, 923, 960], 72, 28),
    fit([1075, 52, 1413, 960], 72, 28),
  ];
}
function assemble(models) {
  const [e, se, s, ne, n] = models.map(({ rows }, i) => right(rows, i < 2 ? 9 : 10));
  return [e, se, s, opposite(se), opposite(e), opposite(ne), n, ne];
}
module.exports = { rawViews, assemble };

// [first column, last column, upper lid] in the 48×72 drawing, before vertical padding.
const eyes = [
  [[27, 31, 17]],
  [
    [22, 26, 18],
    [30, 31, 18],
  ],
  [
    [18, 22, 17],
    [25, 29, 17],
  ],
  [
    [16, 17, 18],
    [21, 25, 18],
  ],
  [[16, 20, 17]],
  [],
  [],
  [],
];
function blink(view, boxes, full) {
  const rows = structuredClone(view);
  for (const [l, r, y] of boxes) {
    const start = l === 18 ? 19 : l,
      end = l === 25 ? 28 : r;
    for (let j = 0; j < 4; j++) {
      if (full || j < 2) rows[y + j].fill(4, l, r + 1);
    }
    rows[y + (full ? 2 : 1)].fill(1, start, end + 1);
  }
  return rows;
}
// The trailing shoulder is high as he arrives. The gaze turns to the canvas
// and that shoulder releases. Both shoe contacts and the entire waist stay put.
function arrival(west, northwest) {
  const rows = structuredClone(northwest);
  for (let y = 0; y <= 25; y++) rows[y] = west[y].slice();
  rows[26].fill(1, 17, 23);
  rows[26][23] = 5;
  for (let y = 29; y < 38; y++) rows[y].splice(25, 10, ...northwest[y + 1].slice(25, 35));
  return rows;
}
function poses(models) {
  const source = restore(rawViews(models), require("./d2-edits.json"));
  const views = restore(
    assemble(source).map((rows) => ({ rows })),
    require("./angles.json"),
  ).map(({ rows }) => rows);
  const frames = views.map((rows, i) => ({ rows, boxes: eyes[i] }));
  for (const full of [false, true])
    views.forEach((view, i) => frames.push({ rows: blink(view, eyes[i], full), boxes: eyes[i] }));
  frames.push({ rows: arrival(views[4], views[5]), boxes: eyes[4] }, frames[5]);
  return frames;
}
module.exports.poses = poses;
