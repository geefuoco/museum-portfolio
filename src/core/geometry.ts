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
