export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function isInside(point: Point, { x, y, width, height }: Rect): boolean {
  return point.x > x && point.x < x + width && point.y > y && point.y < y + height;
}
