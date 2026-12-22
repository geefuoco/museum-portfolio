import { box, dot } from "./pixels.mjs";
const recess = 0x14192c,
  brass = 0xd2a177,
  glint = 0xfdd97e;
export function cornerstone() {
  box(433, 149, 5, 1, recess);
  box(434, 148, 3, 1, brass);
  box(435, 147, 1, 3, brass);
  dot(435, 148, glint);
}
