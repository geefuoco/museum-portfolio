import { pngProblem, type Size } from "./painting";
import type { MuseumRoom } from "./museum";
import type { Heading } from "./stride";

export interface ArtFile {
  href: string;
}

export interface ArtImage extends Size {
  file: ArtFile;
}

export interface AvatarSheet extends ArtImage {
  frame: Size;
  anchor: { x: number; y: number };
  rows: readonly Heading[];
  idleFrames: number;
  walkFrames: number;
}

export interface PedestalArt {
  image: ArtImage;
  shade: ArtImage;
  centre: number;
  glints: [x: number, y: number, delay: number][];
}

export interface StatueArt {
  image: ArtImage;
  shade: ArtImage;
}

export interface RoomLayoutArt {
  image: ArtImage;
  floorShade: ArtImage;
  balcony: ArtImage;
  pedestals: Record<string, PedestalArt>;
  founderStatue?: StatueArt;
  pieces: Record<string, ArtImage>;
  barriers: Record<string, ArtImage>;
}

export interface ArtManifest {
  avatar: AvatarSheet;
  layouts: Record<string, RoomLayoutArt>;
}

export type ReadArt = (file: ArtFile) => { name: string; bytes: Uint8Array | null };

export function checkArt(manifest: ArtManifest, rooms: MuseumRoom[], read: ReadArt): string[] {
  const images = [manifest.avatar, ...Object.values(manifest.layouts).flatMap(layoutImages)];
  const oneRoomPerLayout = new Map(rooms.map((room) => [room.layout, room])).values();
  return [
    ...images.flatMap((image) => checkImage(image, read)),
    ...[...oneRoomPerLayout].flatMap((room) => [
      ...checkRoomArt(room, manifest),
      ...checkStatue(room, manifest),
      ...checkPieces(room, manifest),
    ]),
  ];
}

function layoutImages({
  image,
  floorShade,
  balcony,
  pedestals,
  barriers,
  pieces,
  founderStatue,
}: RoomLayoutArt): ArtImage[] {
  const layers = Object.values(pedestals).flatMap((pedestal) => [pedestal.image, pedestal.shade]);
  const statue = founderStatue ? [founderStatue.image, founderStatue.shade] : [];
  const standing = [...Object.values(pieces), ...Object.values(barriers), ...statue];
  return [image, floorShade, balcony, ...layers, ...standing];
}

function checkImage(image: ArtImage, read: ReadArt): string[] {
  const { name, bytes } = read(image.file);
  const problem = pngProblem(bytes, image);
  return problem ? [`${name} ${problem}`] : [];
}

function checkRoomArt(room: MuseumRoom, { layouts }: ArtManifest): string[] {
  const { layout, displays, doors } = room;
  if (!Object.hasOwn(layouts, layout)) return [`Room Layout "${layout}" has no art`];
  const { pedestals, barriers } = layouts[layout];
  const drawn = Object.keys(pedestals);
  const undrawn = displays
    .filter(({ name }) => !drawn.includes(name))
    .map(
      ({ name }) =>
        `Display "${name}" in Room Layout "${layout}" has no pedestal art, but every Display must have some. ` +
        `Pedestals found: ${drawn.join(", ") || "none"}`,
    );
  const unbarred = doors
    .filter(({ name }) => !Object.hasOwn(barriers, name))
    .map(
      ({ name }) =>
        `Door "${name}" in Room Layout "${layout}" has no barrier art, but every door must have some. ` +
        `Barriers found: ${Object.keys(barriers).join(", ") || "none"}`,
    );
  return [...undrawn, ...unbarred];
}

function checkPieces({ layout, collision }: MuseumRoom, { layouts }: ArtManifest): string[] {
  if (!Object.hasOwn(layouts, layout)) return [];
  const { pieces } = layouts[layout];
  return collision
    .flatMap(({ piece }) => piece ?? [])
    .filter((name) => !Object.hasOwn(pieces, name))
    .map(
      (name) =>
        `Piece "${name}" in Room Layout "${layout}" has no art, but every piece must have some. ` +
        `Pieces found: ${Object.keys(pieces).join(", ") || "none"}`,
    );
}

function checkStatue({ layout, plaques }: MuseumRoom, { layouts }: ArtManifest): string[] {
  const stands = plaques.some(({ name }) => name === "founder-statue");
  if (!stands || !layouts[layout] || layouts[layout].founderStatue) return [];
  return [`Room Layout "${layout}" has a Founder Statue, but no art for it`];
}
