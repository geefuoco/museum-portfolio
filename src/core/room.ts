import type { Rect } from "./geometry";

export interface NamedArea {
  name: string;
  area: Rect;
}

export interface PlaqueArea extends NamedArea {
  name: "cornerstone" | "founder-statue";
}

export interface Obstacle extends Rect {
  display?: string;
  door?: string;
  piece?: string;
}

export interface Room {
  id: string;
  collision: Obstacle[];
  doors: NamedArea[];
  displays: NamedArea[];
  plaques: PlaqueArea[];
}

export type RoomResult = { ok: true; room: Room } | { ok: false; errors: string[] };

export function loadRoom(id: string, input: unknown): RoomResult {
  if (!isObject(input) || input.type !== "map" || !Array.isArray(input.layers)) {
    return { ok: false, errors: ["Room Layout must be a Tiled map with a list of layers"] };
  }
  const errors: string[] = [];
  const obstacles = readLayer(input.layers, "collision", errors);
  const doors = readNamedLayer(input.layers, "doors", errors);
  const displays = readNamedLayer(input.layers, "displays", errors);
  const plaques = readPlaques(input.layers, errors);
  const collision = obstacles.map((obstacle) => readObstacle(obstacle, doors, displays, errors));
  const room = { id, collision, doors, displays, plaques };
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
    const area = { x, y, width, height };
    return [{ position: index + 1, name: object.name, area, properties: object.properties }];
  });
}

function readObstacle(
  { position, area, properties }: ReturnType<typeof readLayer>[number],
  doors: NamedArea[],
  displays: NamedArea[],
  errors: string[],
): Obstacle {
  const label = `Room Layout layer "collision" object #${position}`;
  const obstacle: Obstacle = { ...area };
  const owners = { door: doors, display: displays };
  for (const { name: key, value } of Array.isArray(properties) ? properties.filter(isObject) : []) {
    if (key === "piece") {
      if (isSlug(value)) obstacle.piece = value;
      else errors.push(`${label} piece must use lowercase letters, digits and hyphens`);
    }
    if (key !== "door" && key !== "display") continue;
    const owner = owners[key].find(({ name }) => name === value);
    if (owner) obstacle[key] = owner.name;
    else {
      const kind = key === "door" ? "door" : "Display";
      errors.push(
        `${label} belongs to ${kind} ${JSON.stringify(value)}, but there is no such ${kind}`,
      );
    }
  }
  return obstacle;
}

function readPlaques(layers: unknown[], errors: string[]): PlaqueArea[] {
  return readNamedLayer(layers, "plaques", errors).flatMap(({ name, area }) => {
    if (name === "cornerstone" || name === "founder-statue") return [{ name, area }];
    errors.push(`Room Layout layer "plaques" has no Plaque to open at "${name}"`);
    return [];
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

function isRectangle(value: unknown): value is Rect & { name: unknown; properties?: unknown } {
  return (
    isObject(value) &&
    [value.x, value.y, value.width, value.height].every(Number.isFinite) &&
    Number(value.width) > 0 &&
    Number(value.height) > 0 &&
    !value.rotation &&
    !["ellipse", "point", "polygon", "polyline", "text", "gid"].some((shape) => value[shape])
  );
}

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}
