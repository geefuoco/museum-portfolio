import { pixels, width, height, box, dot, line, oval } from "./pixels.mjs";
export const midnight = 0x100f1c,
  basalt = 0x272433,
  bronze = 0x83502d,
  gilt = 0xd79245,
  shine = 0xffda81,
  ivory = 0xfff7ce;
export const clamp = (t) => Math.max(0, Math.min(1, t));
export function hash(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function grain(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j;
  return (
    (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) +
    (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
  );
}
export function rgb(r, g, b) {
  return (
    (Math.min(255, Math.max(0, r)) << 16) |
    (Math.min(255, Math.max(0, g)) << 8) |
    Math.min(255, Math.max(0, b)) |
    0
  );
}
export function tone(c, r, g = r, b = g, offset = 0) {
  return rgb((c >> 16) * r + offset, ((c >> 8) & 255) * g + offset, (c & 255) * b + offset);
}
export function blend(a, b, t) {
  const f = clamp(t),
    s = 1 - f;
  return rgb(
    (a >> 16) * s + (b >> 16) * f,
    ((a >> 8) & 255) * s + ((b >> 8) & 255) * f,
    (a & 255) * s + (b & 255) * f,
  );
}
export function add(a, b, t) {
  return rgb(
    (a >> 16) + (b >> 16) * t,
    ((a >> 8) & 255) + ((b >> 8) & 255) * t,
    (a & 255) + (b & 255) * t,
  );
}
export function region(x, y, w, h, shade) {
  for (let j = Math.max(0, y); j < Math.min(y + h, height); j++)
    for (let i = Math.max(0, x); i < Math.min(x + w, width); i++) {
      const p = j * width + i;
      pixels[p] = shade(i, j, pixels[p]);
    }
}
export function halo(x, y, rx, ry, color, strength = 1) {
  region(x - rx, y - ry, rx * 2 + 1, ry * 2 + 1, (u, v, c) => {
    const f = 1 - ((u - x) / rx) ** 2 - ((v - y) / ry) ** 2;
    return f > 0 ? add(c, color, strength * f ** 3) : c;
  });
}
export function rose(cx, cy, reach, taper, diagonal, lit = shine, dim = bronze) {
  for (let dy = -reach; dy <= reach; dy++)
    for (let dx = -reach; dx <= reach; dx++) {
      const across = Math.abs(dx),
        down = Math.abs(dy);
      const point = Math.max(across, down) + taper * Math.min(across, down) <= reach;
      const spur = across === down && across <= diagonal;
      if (!point && !spur) continue;
      const shaded = across !== down && dx && dy && dx * dy > 0 === across > down;
      dot(cx + dx, cy + dy, shaded ? dim : lit);
    }
  dot(cx, cy, ivory);
}
export function trim(x, y, w, colors) {
  for (const [i, c] of colors.entries()) box(x, y + i, w, 1, c);
}
export function sconce(cx, y, s = 1) {
  const at = (x, v) => [cx + Math.round(x * s), y + Math.round(v * s)];
  const bar = (x, v, w, h, c) =>
    box(...at(x, v), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)), c);
  bar(-1, -16, 3, 32, midnight);
  bar(0, -15, 1, 28, gilt);
  bar(-6, -7, 13, 14, midnight);
  bar(-5, -6, 11, 11, 0xb55320);
  bar(-4, -5, 9, 10, shine);
  bar(-3, -5, 6, 10, ivory);
  bar(-1, -6, 2, 11, 0xfffef3);
  for (const k of [-1, 1]) {
    line(...at(0, -14), ...at(k * 7, -7), midnight, 2);
    line(...at(0, -13), ...at(k * 6, -7), bronze);
    line(...at(0, 11), ...at(k * 6, 6), midnight, 2);
    line(...at(0, 10), ...at(k * 6, 6), gilt);
    bar(k * 4, -6, 1, 12, bronze);
  }
  bar(-7, -8, 15, 2, midnight);
  bar(-5, -7, 11, 1, gilt);
  bar(-6, 6, 13, 2, bronze);
  bar(-5, 6, 10, 1, shine);
  oval(...at(0, 13), 1, 2, gilt);
}
