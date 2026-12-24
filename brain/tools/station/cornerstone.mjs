import { box, dot } from "./pixels.mjs";
const recess = 0x24110b,
  brass = 0xd2a177,
  glint = 0xfdd97e;
export function cornerstone() {
  box(203, 149, 5, 1, recess);
  box(204, 148, 3, 1, brass);
  box(205, 147, 1, 3, brass);
  dot(205, 148, glint);
}
