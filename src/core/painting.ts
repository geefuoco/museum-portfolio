export interface Size {
  width: number;
  height: number;
}

export const PAINTING_WIDTH = 168;
export const PAINTING_HEIGHT = 160;
export const PAINTING_TOP = 40;
export const PAINTING_FRAMES = 8;
export const PAINTING_SHEET = {
  width: PAINTING_WIDTH * (PAINTING_FRAMES + 1),
  height: PAINTING_HEIGHT,
};

const FRAME_SECONDS = 0.75;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PNG_HEADER_LENGTH = 24;

export function paintingFrame(seconds: number): number {
  return Math.floor(seconds / FRAME_SECONDS) % PAINTING_FRAMES;
}

export function checkPainting(exhibitId: string, file: Uint8Array): string[] {
  const problem = pngProblem(file, PAINTING_SHEET);
  if (!problem) return [];
  return [
    `Exhibit "${exhibitId}" painting ${problem}: ` +
      `${PAINTING_FRAMES} frames of ${PAINTING_WIDTH}x${PAINTING_HEIGHT} in a row, then the light the piece casts`,
  ];
}

export function pngProblem(file: Uint8Array | null, { width, height }: Size): string | null {
  const found = file && pngSize(file);
  if (found?.width === width && found.height === height) return null;
  const size = found ? `is ${found.width}x${found.height}` : "is not a PNG";
  return `${file ? size : "is missing"}, but must be a ${width}x${height} PNG`;
}

function pngSize(file: Uint8Array): Size | null {
  if (file.length < PNG_HEADER_LENGTH || PNG_SIGNATURE.some((byte, i) => file[i] !== byte))
    return null;
  const header = new DataView(file.buffer, file.byteOffset, file.byteLength);
  return { width: header.getUint32(16), height: header.getUint32(20) };
}
