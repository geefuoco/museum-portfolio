import { dot } from "./pixels.mjs";
const offsets = [0.125, 0.375, 0.625, 0.875];
export function crisp(left, top, w, h, colorAt) {
  const cells = [];
  for (let y = top; y < top + h; y++)
    for (let x = left; x < left + w; x++) {
      const votes = new Map();
      for (const v of offsets)
        for (const u of offsets) {
          const color = colorAt(x + u - 0.5, y + v - 0.5);
          votes.set(color, (votes.get(color) ?? 0) + 1);
        }
      const [[color]] = [...votes].sort((a, b) => b[1] - a[1]);
      if (color !== null) cells.push([x, y, color]);
    }
  return (hidden = () => false) => {
    for (const [x, y, color] of cells) if (!hidden(x, y)) dot(x, y, color);
  };
}
