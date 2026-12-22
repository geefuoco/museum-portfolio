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
      ...checkPedestals(room, manifest),
      ...checkStatue(room, manifest),
    ]),
  ];
}

function layoutImages({
  image,
  floorShade,
  balcony,
  pedestals,
  founderStatue,
}: RoomLayoutArt): ArtImage[] {
  const layers = Object.values(pedestals).flatMap((pedestal) => [pedestal.image, pedestal.shade]);
  const statue = founderStatue ? [founderStatue.image, founderStatue.shade] : [];
  return [image, floorShade, balcony, ...layers, ...statue];
}

function checkImage(image: ArtImage, read: ReadArt): string[] {
  const { name, bytes } = read(image.file);
  const problem = pngProblem(bytes, image);
  return problem ? [`${name} ${problem}`] : [];
}

function checkPedestals({ layout, displays }: MuseumRoom, { layouts }: ArtManifest): string[] {
  if (!Object.hasOwn(layouts, layout)) return [`Room Layout "${layout}" has no art`];
  const drawn = Object.keys(layouts[layout].pedestals);
  return displays
    .filter(({ name }) => !drawn.includes(name))
    .map(
      ({ name }) =>
        `Display "${name}" in Room Layout "${layout}" has no pedestal art, but every Display must have some. ` +
        `Pedestals found: ${drawn.join(", ") || "none"}`,
    );
}

function checkStatue({ layout, plaques }: MuseumRoom, { layouts }: ArtManifest): string[] {
  const stands = plaques.some(({ name }) => name === "founder-statue");
  if (!stands || !layouts[layout] || layouts[layout].founderStatue) return [];
  return [`Room Layout "${layout}" has a Founder Statue, but no art for it`];
}
