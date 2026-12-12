import type { Lighting } from "../core/lighting";
import { UNLIT_RAMPS } from "../core/lighting";
import { LAMPLIGHT_RAMPS, RAMP_NAMES, SHADES_PER_RAMP, rampIndex } from "../core/palette";
import type { MaterialFrame } from "../core/raster";

export const NATIVE_WIDTH = 320;
export const NATIVE_HEIGHT = 180;
export const MAX_LAMPS = 16;
export const BAND_EDGE_DITHER_WIDTH = 0.5;

export class WebGLUnavailableError extends Error {
  constructor() {
    super("This browser cannot create a WebGL2 context, so the Museum cannot be drawn.");
    this.name = "WebGLUnavailableError";
  }
}

const vertexShaderSource = `#version 300 es
const vec2 fullScreenTriangle[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));

void main() {
  gl_Position = vec4(fullScreenTriangle[gl_VertexID], 0.0, 1.0);
}
`;

const fragmentShaderSource = `#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;

const int MAX_LAMPS = ${MAX_LAMPS};
const int NOTHING_DRAWN = 0;
const int INK_RAMP = ${rampIndex("ink")};
const int DEEPEST_SHADE = 0;
const int BRIGHTEST_SHADE = ${SHADES_PER_RAMP - 1};
const float BAND_EDGE_DITHER_WIDTH = ${BAND_EDGE_DITHER_WIDTH.toFixed(3)};

const float bayer4x4[16] = float[16](
   0.0,  8.0,  2.0, 10.0,
  12.0,  4.0, 14.0,  6.0,
   3.0, 11.0,  1.0,  9.0,
  15.0,  7.0, 13.0,  5.0
);

uniform usampler2D materialFrame;
uniform sampler2D palette;
uniform ivec2 nativeSize;
uniform vec2 viewportOrigin;
uniform float pixelScale;
uniform float ambient;
uniform vec4 lamps[MAX_LAMPS];
uniform int lampCount;
uniform int unlitRampMask;

out vec4 outColour;

float ditherThreshold(ivec2 nativePixel) {
  int column = nativePixel.x & 3;
  int row = nativePixel.y & 3;
  return bayer4x4[row * 4 + column] / 16.0;
}

float bandEdgeFraction(float shadeWithinBand) {
  return clamp((shadeWithinBand - 0.5) / BAND_EDGE_DITHER_WIDTH + 0.5, 0.0, 1.0);
}

float lampFalloff(float distanceOverRadius) {
  return 1.0 - smoothstep(0.0, 1.0, distanceOverRadius);
}

float shadeOffsetAt(vec2 nativePixelCentre) {
  float offset = ambient;
  for (int lampNumber = 0; lampNumber < MAX_LAMPS; lampNumber++) {
    if (lampNumber >= lampCount) {
      break;
    }
    vec4 lamp = lamps[lampNumber];
    vec2 lampPosition = lamp.xy;
    float lampRadius = lamp.z;
    float lampStrength = lamp.w;
    float distanceOverRadius = distance(nativePixelCentre, lampPosition) / lampRadius;
    offset += lampStrength * lampFalloff(distanceOverRadius);
  }
  return offset;
}

bool isUnlit(int ramp) {
  return ((unlitRampMask >> ramp) & 1) == 1;
}

vec4 paletteColour(int ramp, int shade) {
  return texelFetch(palette, ivec2(shade, ramp - 1), 0);
}

void main() {
  vec2 scaledPosition = (gl_FragCoord.xy - viewportOrigin) / pixelScale;
  ivec2 nativePixel = ivec2(int(floor(scaledPosition.x)), nativeSize.y - 1 - int(floor(scaledPosition.y)));
  uvec2 material = texelFetch(materialFrame, nativePixel, 0).rg;
  int ramp = int(material.r);
  int baseShade = int(material.g);

  if (ramp == NOTHING_DRAWN) {
    outColour = paletteColour(INK_RAMP, DEEPEST_SHADE);
    return;
  }
  if (isUnlit(ramp)) {
    outColour = paletteColour(ramp, baseShade);
    return;
  }

  vec2 nativePixelCentre = vec2(nativePixel) + 0.5;
  float continuousShade = float(baseShade) + shadeOffsetAt(nativePixelCentre);
  float band = floor(continuousShade);
  float litShade = floor(band + bandEdgeFraction(continuousShade - band) + ditherThreshold(nativePixel));
  int shade = clamp(int(litShade), DEEPEST_SHADE, BRIGHTEST_SHADE);
  outColour = paletteColour(ramp, shade);
}
`;

interface Uniforms {
  materialFrame: WebGLUniformLocation | null;
  palette: WebGLUniformLocation | null;
  nativeSize: WebGLUniformLocation | null;
  viewportOrigin: WebGLUniformLocation | null;
  pixelScale: WebGLUniformLocation | null;
  ambient: WebGLUniformLocation | null;
  lamps: WebGLUniformLocation | null;
  lampCount: WebGLUniformLocation | null;
  unlitRampMask: WebGLUniformLocation | null;
}

export interface Viewport {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
}

export function fitWholeNumberScale(canvasWidth: number, canvasHeight: number): Viewport {
  const scale = Math.max(
    1,
    Math.floor(Math.min(canvasWidth / NATIVE_WIDTH, canvasHeight / NATIVE_HEIGHT)),
  );
  const width = NATIVE_WIDTH * scale;
  const height = NATIVE_HEIGHT * scale;
  return {
    x: Math.floor((canvasWidth - width) / 2),
    y: Math.floor((canvasHeight - height) / 2),
    width,
    height,
    scale,
  };
}

export class WebGLRenderer {
  readonly #canvas: HTMLCanvasElement;
  readonly #gl: WebGL2RenderingContext;
  readonly #program: WebGLProgram;
  readonly #uniforms: Uniforms;
  readonly #materialTexture: WebGLTexture;
  readonly #paletteTexture: WebGLTexture;
  readonly #vertexArray: WebGLVertexArrayObject;
  readonly #materialBytes = new Uint8Array(NATIVE_WIDTH * NATIVE_HEIGHT * 2);
  readonly #lampValues = new Float32Array(MAX_LAMPS * 4);
  readonly #resizeObserver: ResizeObserver;
  #lastFrame: { frame: MaterialFrame; lighting: Lighting } | undefined;

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      throw new WebGLUnavailableError();
    }
    this.#canvas = canvas;
    this.#gl = gl;
    this.#program = linkProgram(gl, vertexShaderSource, fragmentShaderSource);
    this.#uniforms = {
      materialFrame: gl.getUniformLocation(this.#program, "materialFrame"),
      palette: gl.getUniformLocation(this.#program, "palette"),
      nativeSize: gl.getUniformLocation(this.#program, "nativeSize"),
      viewportOrigin: gl.getUniformLocation(this.#program, "viewportOrigin"),
      pixelScale: gl.getUniformLocation(this.#program, "pixelScale"),
      ambient: gl.getUniformLocation(this.#program, "ambient"),
      lamps: gl.getUniformLocation(this.#program, "lamps"),
      lampCount: gl.getUniformLocation(this.#program, "lampCount"),
      unlitRampMask: gl.getUniformLocation(this.#program, "unlitRampMask"),
    };
    this.#vertexArray = required(gl.createVertexArray(), "vertex array");
    this.#materialTexture = createNearestTexture(gl);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RG8UI,
      NATIVE_WIDTH,
      NATIVE_HEIGHT,
      0,
      gl.RG_INTEGER,
      gl.UNSIGNED_BYTE,
      null,
    );
    this.#paletteTexture = createNearestTexture(gl);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      SHADES_PER_RAMP,
      RAMP_NAMES.length,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      paletteBytes(),
    );
    this.#resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        this.#resizeTo(entry);
      }
    });
    this.#resizeObserver.observe(canvas, { box: "device-pixel-content-box" });
    this.#resizeToClientSize();
  }

  draw(frame: MaterialFrame, lighting: Lighting): void {
    if (frame.width !== NATIVE_WIDTH || frame.height !== NATIVE_HEIGHT) {
      throw new Error(
        `The renderer draws ${NATIVE_WIDTH}x${NATIVE_HEIGHT} frames, not ${frame.width}x${frame.height}`,
      );
    }
    if (lighting.lamps.length > MAX_LAMPS) {
      throw new Error(
        `The renderer lights at most ${MAX_LAMPS} lamps, not ${lighting.lamps.length}`,
      );
    }
    this.#lastFrame = { frame, lighting };
    const gl = this.#gl;
    this.#uploadMaterials(frame);
    this.#uploadLighting(lighting);

    const viewport = fitWholeNumberScale(gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    const ink = LAMPLIGHT_RAMPS.ink[0];
    gl.clearColor((ink?.r ?? 0) / 255, (ink?.g ?? 0) / 255, (ink?.b ?? 0) / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);

    gl.useProgram(this.#program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.#materialTexture);
    gl.uniform1i(this.#uniforms.materialFrame, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.#paletteTexture);
    gl.uniform1i(this.#uniforms.palette, 1);
    gl.uniform2i(this.#uniforms.nativeSize, NATIVE_WIDTH, NATIVE_HEIGHT);
    gl.uniform2f(this.#uniforms.viewportOrigin, viewport.x, viewport.y);
    gl.uniform1f(this.#uniforms.pixelScale, viewport.scale);
    gl.uniform1i(this.#uniforms.unlitRampMask, unlitRampMask());

    gl.bindVertexArray(this.#vertexArray);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    this.#resizeObserver.disconnect();
    const gl = this.#gl;
    gl.deleteTexture(this.#materialTexture);
    gl.deleteTexture(this.#paletteTexture);
    gl.deleteVertexArray(this.#vertexArray);
    gl.deleteProgram(this.#program);
  }

  #uploadMaterials(frame: MaterialFrame): void {
    const bytes = this.#materialBytes;
    for (let index = 0; index < frame.ramps.length; index += 1) {
      bytes[index * 2] = frame.ramps[index] ?? 0;
      bytes[index * 2 + 1] = frame.shades[index] ?? 0;
    }
    const gl = this.#gl;
    gl.bindTexture(gl.TEXTURE_2D, this.#materialTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      NATIVE_WIDTH,
      NATIVE_HEIGHT,
      gl.RG_INTEGER,
      gl.UNSIGNED_BYTE,
      bytes,
    );
  }

  #uploadLighting(lighting: Lighting): void {
    const values = this.#lampValues;
    values.fill(0);
    lighting.lamps.forEach((lamp, index) => {
      values.set([lamp.x, lamp.y, lamp.radius, lamp.strength], index * 4);
    });
    const gl = this.#gl;
    gl.useProgram(this.#program);
    gl.uniform1f(this.#uniforms.ambient, lighting.ambient);
    gl.uniform4fv(this.#uniforms.lamps, values);
    gl.uniform1i(this.#uniforms.lampCount, lighting.lamps.length);
  }

  #resizeTo(entry: ResizeObserverEntry): void {
    const devicePixels = entry.devicePixelContentBoxSize[0];
    if (devicePixels) {
      this.#setBackingSize(devicePixels.inlineSize, devicePixels.blockSize);
    } else {
      this.#resizeToClientSize();
    }
  }

  #resizeToClientSize(): void {
    const ratio = window.devicePixelRatio || 1;
    this.#setBackingSize(
      Math.round(this.#canvas.clientWidth * ratio),
      Math.round(this.#canvas.clientHeight * ratio),
    );
  }

  #setBackingSize(width: number, height: number): void {
    const backingWidth = Math.max(1, width);
    const backingHeight = Math.max(1, height);
    if (this.#canvas.width === backingWidth && this.#canvas.height === backingHeight) {
      return;
    }
    this.#canvas.width = backingWidth;
    this.#canvas.height = backingHeight;
    if (this.#lastFrame) {
      this.draw(this.#lastFrame.frame, this.#lastFrame.lighting);
    }
  }
}

function unlitRampMask(): number {
  return UNLIT_RAMPS.reduce((mask, ramp) => mask | (1 << rampIndex(ramp)), 0);
}

function paletteBytes(): Uint8Array {
  const bytes = new Uint8Array(RAMP_NAMES.length * SHADES_PER_RAMP * 4);
  RAMP_NAMES.forEach((name, row) => {
    LAMPLIGHT_RAMPS[name].forEach((colour, shade) => {
      bytes.set([colour.r, colour.g, colour.b, 255], (row * SHADES_PER_RAMP + shade) * 4);
    });
  });
  return bytes;
}

function createNearestTexture(gl: WebGL2RenderingContext): WebGLTexture {
  const texture = required(gl.createTexture(), "texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function compileShader(gl: WebGL2RenderingContext, type: GLenum, source: string): WebGLShader {
  const shader = required(gl.createShader(type), "shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader failed to compile: ${log ?? "no log"}`);
  }
  return shader;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram {
  const program = required(gl.createProgram(), "program");
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Shader program failed to link: ${gl.getProgramInfoLog(program) ?? "no log"}`);
  }
  return program;
}

function required<T>(value: T | null, what: string): T {
  if (value === null) {
    throw new Error(`WebGL could not create a ${what}`);
  }
  return value;
}
