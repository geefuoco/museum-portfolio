import { pngProblem, type Size } from "./painting";
import type { Room } from "./room";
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

export interface RoomArt {
  image: ArtImage;
  floorShade: ArtImage;
  balcony: ArtImage;
  pedestals: Record<string, PedestalArt>;
}

export interface ArtManifest {
  avatar: AvatarSheet;
  rooms: Record<string, RoomArt>;
}

export type ReadArt = (file: ArtFile) => { name: string; bytes: Uint8Array | null };

export function checkArt(manifest: ArtManifest, rooms: Room[], read: ReadArt): string[] {
  const images = [manifest.avatar, ...Object.values(manifest.rooms).flatMap(roomImages)];
  return [
    ...images.flatMap((image) => checkImage(image, read)),
    ...rooms.flatMap((room) => checkPedestals(room, manifest)),
  ];
}

function roomImages({ image, floorShade, balcony, pedestals }: RoomArt): ArtImage[] {
  const layers = Object.values(pedestals).flatMap((pedestal) => [pedestal.image, pedestal.shade]);
  return [image, floorShade, balcony, ...layers];
}

function checkImage(image: ArtImage, read: ReadArt): string[] {
  const { name, bytes } = read(image.file);
  const problem = pngProblem(bytes, image);
  return problem ? [`${name} ${problem}`] : [];
}

function checkPedestals({ id, displays }: Room, { rooms }: ArtManifest): string[] {
  if (!Object.hasOwn(rooms, id)) return [`Room "${id}" has no art`];
  const drawn = Object.keys(rooms[id].pedestals);
  return displays
    .filter(({ name }) => !drawn.includes(name))
    .map(
      ({ name }) =>
        `Display "${name}" in Room "${id}" has no pedestal art, but every Display must have some. ` +
        `Pedestals found: ${drawn.join(", ") || "none"}`,
    );
}
