import { existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";
import { type ArtFile, checkArt } from "../core/art";
import type { MuseumRoom } from "../core/museum";
import { museumArt } from "./art";

const root = fileURLToPath(new URL("../..", import.meta.url));

function readArt({ href }: ArtFile) {
  const path = fileURLToPath(href);
  return { name: relative(root, path), bytes: existsSync(path) ? readFileSync(path) : null };
}

export function findArtErrors(rooms: MuseumRoom[]): string[] {
  return checkArt(museumArt, rooms, readArt);
}
