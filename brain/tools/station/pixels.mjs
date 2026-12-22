export const width = 640,
  height = 360;
export const pixels = new Uint32Array(width * height);
export const ink = 0x281418,
  dark = 0x411e19,
  shade = 0x57291d,
  wood = 0x72361f,
  oak = 0x914723,
  edge = 0xb75e2b,
  amber = 0xe68a39,
  brass = 0xf4ae3f,
  gold = 0xffd36a,
  glint = 0xfff0aa;
let clip = () => true;
export function within(test, action) {
  const outer = clip;
  clip = (x, y) => outer(x, y) && test(x, y);
  action();
  clip = outer;
}
export function dot(x, y, c) {
  if (!Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(c))
    throw Error("Invalid pixel " + [x, y, c]);
  if (x >= 0 && x < width && y >= 0 && y < height && clip(x, y)) pixels[y * width + x] = c;
}
export function box(x, y, w, h, c) {
  for (let i = y; i < y + h; i++) for (let j = x; j < x + w; j++) dot(j, i, c);
}
export function line(x, y, u, v, c, w = 1) {
  const n = Math.max(1, Math.abs(u - x), Math.abs(v - y));
  for (let i = 0; i <= n; i++)
    box(x + Math.round((i * (u - x)) / n), y + Math.round((i * (v - y)) / n), w, w, c);
}
export function path(points, c, w = 1) {
  for (let i = 2; i < points.length; i += 2)
    line(points[i - 2], points[i - 1], points[i], points[i + 1], c, w);
}
export function poly(points, c, border) {
  const ys = points.filter((_, i) => i % 2);
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
    const xs = [];
    for (let i = 0; i < points.length; i += 2) {
      const j = (i + 2) % points.length;
      const x1 = points[i],
        y1 = points[i + 1],
        x2 = points[j],
        y2 = points[j + 1];
      if (y1 <= y !== y2 <= y) xs.push(Math.round(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1)));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length; i += 2) box(xs[i], y, xs[i + 1] - xs[i] + 1, 1, c);
  }
  path([...points, ...points.slice(0, 2)], border ?? c);
}
export function oval(x, y, rx, ry, c) {
  for (let i = -ry; i <= ry; i++) {
    const r = Math.floor((rx + 0.5) * Math.sqrt(1 - (i / (ry + 0.5)) ** 2));
    box(x - r, y + i, r * 2 + 1, 1, c);
  }
}
export function bead(x, y, w, h, c, cut = 1) {
  for (let i = 0; i < h; i++) {
    const d = Math.max(0, cut - Math.min(i, h - i - 1));
    box(x + d, y + i, w - 2 * d, 1, c);
  }
}
export function bevel(x, y, w, h, c = wood, light = edge, low = shade, border = ink) {
  bead(x, y, w, h, border);
  box(x + 1, y + 1, w - 2, h - 2, low);
  box(x + 1, y + 1, w - 3, h - 3, c);
  box(x + 2, y + 1, w - 4, 1, light);
  box(x + 1, y + 2, 1, h - 5, light);
}
export function star(x, y, c) {
  box(x - 1, y, 3, 1, c);
  box(x, y - 2, 1, 5, c);
}
