import { region, grain, hash, blend, add, tone, clamp } from "./materials.mjs";

const tau = 2 * Math.PI;
function dial(x, z) {
  const r = Math.hypot(x, z);
  const angle = Math.atan2(z, x) + Math.PI;
  const a = angle / tau;
  const slice = Math.floor(a * 32);
  const alloy = slice % 2 ? 0xb38a51 : 0xd3b180;
  const jade = 0x36505a,
    midnight = 0x202532,
    pearl = 0xc1ac8a;
  if (r > 111) return midnight;
  if (r > 108) return alloy;
  if (r > 106) return midnight;
  if (r > 93) {
    const f = (a * 48) % 1;
    if (Math.abs(f - 0.5) * 2 + Math.abs(r - 99.5) / 6 < 0.93) return f < 0.5 ? alloy : 0x92643a;
    return jade;
  }
  if (r > 91) return midnight;
  if (r > 88) return alloy;
  if (r > 86) return midnight;
  if (r > 80 && (a * 128) % 1 < 0.26 && r > 84 - Number(Math.floor(a * 128) % 4 === 0) * 4)
    return alloy;
  if (r < 12) return r < 8 ? jade : alloy;
  if (r < 16) return midnight;
  for (const [dir, length, w] of [
    [0, 87, 15],
    [tau / 8, 64, 13],
    [tau / 16, 45, 9],
    [-tau / 16, 45, 9],
  ]) {
    const t = ((angle - dir + tau / 8) % (tau / 4)) - tau / 8;
    const edge = (1 - (r * Math.cos(t)) / length) * w - Math.abs(r * Math.sin(t));
    if (edge > 1) return t > 0 ? 0x745036 : 0xe1ba70;
    if (edge > -0.5) return midnight;
  }
  if (Math.abs(r - 49) < 1.2 || Math.abs(r - 71) < 1.2) return alloy;
  if (Math.abs(r - 47) < 1.2 || Math.abs(r - 73) < 1.2) return midnight;
  if (r > 49 && r < 71) return slice % 2 ? 0x45505b : 0x515c61;
  return slice % 2 ? 0x867065 : pearl;
}
function slab(x, z, edge) {
  const u = (x + z) / 47,
    v = (z - x) / 47;
  const i = Math.floor(u),
    j = Math.floor(v),
    du = u - i,
    dv = v - j;
  const seam = Math.min(du, dv, 1 - du, 1 - dv);
  const even = (i + j) % 2 === 0;
  let c = edge ? (even ? 0x56473f : 0x665047) : even ? 0x988274 : 0x86756e;
  c = tone(c, 0.85 + hash(i, j) * 0.26);
  if (seam < 0.016) return tone(c, 0.42);
  if (Math.min(du, dv) < 0.04) return tone(c, 1.28);
  if (Math.min(1 - du, 1 - dv) < 0.038) return tone(c, 0.78);
  for (const k of [u, v])
    if (
      Math.abs(k - Math.round(k)) < 0.1 &&
      Math.max(Math.min(du, 1 - du), Math.min(dv, 1 - dv)) < 0.1
    )
      return 0x433834;
  return c;
}
function stone(x, z) {
  const r = Math.hypot(x, z + 53),
    u = Math.abs(x);
  if (r < 102) return blend(dial(x / 0.905, (z + 53) / 0.905), 0x5a4c46, 0.32);
  if (u > 136 && u < 157) {
    const side = Math.abs(u - 146);
    if (side >= 9) return 0x211c24;
    if (side >= 7) return 0xb48b50;
    if (side >= 5) return 0x433631;
    if (Math.abs(((z + 240) % 24) - 12) + side * 1.6 < 7) return 0xb5935e;
    return 0x2f444b;
  }
  return slab(x, z, u > 157);
}
export function floor() {
  region(0, 147, 640, 213, (x, y) => {
    const k = 1 + (y - 244) / 540;
    const dx = (x - 320) / k,
      z = (y - 244) / (0.46 * k);
    let c = stone(dx, z);
    const base = grain(dx / 15, z / 18);
    const streak = grain(dx / 8 + base * 2, z / 8);
    const vein = grain(dx / 4 + streak, z / 5);
    const patina = base * 0.17 + streak * 0.17 + vein * 0.11 + hash(x, y) * 0.15;
    const seam = Math.abs(streak + base * 0.55 + vein * 0.21 - 0.95) < 0.028;
    c = tone(c, 0.72 + patina + (seam ? 0.11 : 0));
    const u = Math.abs(x - 320);
    const shade = clamp((y - 146) / 40) * clamp((365 - y) / 74) * clamp((335 - u) / 120);
    c = blend(0x16131e, c, 0.29 + 0.64 * shade);
    c = tone(c, 0.93, 0.88, 0.91);
    const window = Math.abs(u - 169 - (y - 165) * 0.17);
    const flicker = 0.64 + grain(x / 14, y) * 0.5;
    const reflection = clamp(1 - window / 62) ** 2 * clamp(1 - (y - 164) / 155) * flicker;
    c = add(c, 0xffba66, 0.51 * reflection);
    const nave = Math.exp(-((x - 320) ** 2 / 3900 + (y - 177) ** 2 / 2200));
    c = add(c, 0xffbf76, nave * 0.2 * flicker);
    if (y < 157) c = tone(c, 0.32 + (y - 147) * 0.064);
    return c;
  });
}
