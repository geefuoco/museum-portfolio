export const SUN = { across: 0.29, depth: 0.6 };
export const WINDOWS = [304, 974];
const floor = 300;
const radius = 80;

function throughGlass(x: number, y: number) {
  const u = Math.abs(x);
  if (u > radius || y > 246 || y < 100 - radius) return false;
  if (y >= 100) {
    return (
      u > 3 &&
      Math.abs(u - 32) > 3 &&
      Math.abs(u - 64) > 3 &&
      [100, 150, 202].every((bar) => Math.abs(y - bar) > 3)
    );
  }
  const v = 100 - y;
  const distance = Math.hypot(u, v);
  if (distance > radius || Math.abs(distance - 31) < 2 || Math.abs(distance - 61) < 2 || v < 3)
    return false;
  const spoke = (Math.round((Math.atan2(u, v) * 8) / Math.PI) * Math.PI) / 8;
  return distance < 29 || Math.abs(u * Math.cos(spoke) - v * Math.sin(spoke)) > 2;
}

export function sunlight(x: number, y: number) {
  if (y < floor) return false;
  const height = (y - floor) / SUN.depth;
  const sourceX = x - height * SUN.across;
  if (x < 268 && y < 427) return false;
  if (x >= 1010 && y < 427) return false;
  if (x >= 1034 + (Math.max(0, y - 405) * SUN.across) / SUN.depth && y < 512) return false;
  return WINDOWS.some((center) => throughGlass(sourceX - center, floor - height));
}
