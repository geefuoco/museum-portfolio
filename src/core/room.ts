import type { Rect } from "./geometry";

export interface NamedArea {
  name: string;
  area: Rect;
}

export interface Room {
  id: string;
  collision: Rect[];
  doors: NamedArea[];
  displays: NamedArea[];
}

export type RoomResult = { ok: true; room: Room } | { ok: false; errors: string[] };

export function loadRoom(id: string, input: unknown): RoomResult {
  if (!isObject(input) || input.type !== "map" || !Array.isArray(input.layers)) {
    return { ok: false, errors: ["Room Layout must be a Tiled map with a list of layers"] };
  }
  const errors: string[] = [];
  const room = {
    id,
    collision: readLayer(input.layers, "collision", errors).map(({ area }) => area),
    doors: readNamedLayer(input.layers, "doors", errors),
    displays: readNamedLayer(input.layers, "displays", errors),
  };
  return errors.length > 0 ? { ok: false, errors } : { ok: true, room };
}

function readLayer(layers: unknown[], name: string, errors: string[]) {
  const label = `Room Layout layer "${name}"`;
  const matches = layers
    .filter(isObject)
    .filter((layer) => layer.type === "objectgroup" && layer.name === name);
  const [layer] = matches;
  if (!layer || matches.length > 1) {
    errors.push(
      `Room Layout must have exactly one object layer named "${name}", found ${matches.length}`,
    );
    return [];
  }
  if (layer.offsetx || layer.offsety) {
    errors.push(`${label} must not be offset`);
  }
  if (!Array.isArray(layer.objects)) {
    errors.push(`${label} must have a list of objects`);
    return [];
  }
  return layer.objects.flatMap((object: unknown, index) => {
    if (!isRectangle(object)) {
      errors.push(`${label} object #${index + 1} must be an unrotated rectangle with a size`);
      return [];
    }
    const { x, y, width, height } = object;
    return [{ position: index + 1, name: object.name, area: { x, y, width, height } }];
  });
}

function readNamedLayer(layers: unknown[], layer: string, errors: string[]): NamedArea[] {
  const label = `Room Layout layer "${layer}"`;
  const seen = new Set<string>();
  return readLayer(layers, layer, errors).flatMap(({ position, name, area }) => {
    if (!isSlug(name)) {
      errors.push(
        `${label} object #${position} name must use lowercase letters, digits and hyphens`,
      );
      return [];
    }
    if (seen.has(name)) {
      errors.push(`${label} has more than one object named "${name}"`);
    }
    seen.add(name);
    return [{ name, area }];
  });
}

function isRectangle(value: unknown): value is Rect & { name: unknown } {
  return (
    isObject(value) &&
    [value.x, value.y, value.width, value.height].every(Number.isFinite) &&
    Number(value.width) > 0 &&
    Number(value.height) > 0 &&
    !value.rotation &&
    !["ellipse", "point", "polygon", "polyline", "text", "gid"].some((shape) => value[shape])
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}
