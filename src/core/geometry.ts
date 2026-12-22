export interface Tile {
  column: number;
  row: number;
}

export interface Point {
  x: number;
  y: number;
}

export function tileCenter(tile: Tile, tileSize: number): Point {
  return {
    x: tile.column * tileSize + tileSize / 2,
    y: tile.row * tileSize + tileSize / 2,
  };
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
