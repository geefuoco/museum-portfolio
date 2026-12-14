import type { Lighting } from "../core/lighting";
import { BEAM_EDGE_SOFTNESS, BEAM_FADE_START, UNLIT_RAMPS } from "../core/lighting";
import {
  LAMPLIGHT_RAMPS,
  RAMP_NAMES,
  SHADES_PER_RAMP,
  rampIndex,
  type RampName,
} from "../core/palette";
import { DETAIL_SCALE, type MaterialFrame } from "../core/raster";

export const WORLD_WIDTH = 320;
export const WORLD_HEIGHT = 180;
export const NATIVE_WIDTH = WORLD_WIDTH * DETAIL_SCALE;
export const NATIVE_HEIGHT = WORLD_HEIGHT * DETAIL_SCALE;
export const MAX_LAMPS = 16;
export const MAX_BEAMS = 12;
export const WARM_LIGHT_SHADE = 1;
export const WARM_TINT_BANDS = 6;
export const BAND_EDGE_DITHER_WIDTH = 0.5;
export const HAZE_LIGHT_SHADE = 3;
export const HAZE_STEPS = 8;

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
const int MAX_BEAMS = ${MAX_BEAMS};
const int INK_RAMP = ${rampIndex("ink")};
const int GLOW_RAMP = ${rampIndex("glow")};
const int WARM_LIGHT_SHADE = ${WARM_LIGHT_SHADE};
const float WARM_TINT_BANDS = ${WARM_TINT_BANDS.toFixed(1)};
const int HAZE_LIGHT_SHADE = ${HAZE_LIGHT_SHADE};
const float HAZE_STEPS = ${HAZE_STEPS.toFixed(1)};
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
const int DETAIL_SCALE = ${DETAIL_SCALE};
uniform ivec2 nativeSize;
uniform vec2 viewportOrigin;
uniform float pixelScale;
uniform float ambient;
uniform vec4 lamps[MAX_LAMPS];
uniform vec4 lampShape[MAX_LAMPS];
uniform float lampHaze[MAX_LAMPS];
uniform int lampRampMask[MAX_LAMPS];
uniform int lampCount;
uniform vec4 beamSpans[MAX_BEAMS];
uniform vec4 beamFeet[MAX_BEAMS];
uniform vec4 beamLook[MAX_BEAMS];
uniform vec3 beamPanes[MAX_BEAMS];
uniform int beamRampMask[MAX_BEAMS];
uniform float beamHaze[MAX_BEAMS];
uniform int beamCount;
uniform float warmth;
uniform int warmRampMask;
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

float ditheredBand(float continuous, float threshold) {
  float band = floor(continuous);
  return floor(band + bandEdgeFraction(continuous - band) + threshold);
}

float lampFalloff(float distanceOverRadius, float rim) {
  return 1.0 - smoothstep(1.0 - rim, 1.0, distanceOverRadius);
}

bool lights(int rampMask, int ramp) {
  return rampMask == 0 || ((rampMask >> ramp) & 1) == 1;
}

float lampReach(vec4 lamp, vec4 shape, vec2 point) {
  vec2 stretched = vec2(point.x - lamp.x, (point.y - lamp.y) / shape.x);
  return length(stretched) / lamp.z;
}

float lampLightAt(vec4 lamp, vec4 shape, float reach) {
  float rim = shape.y;
  float ringRise = shape.w * smoothstep(1.0 - 2.0 * rim, 1.0 - rim, reach);
  return (lamp.w + ringRise) * lampFalloff(reach, rim);
}

float distanceToInnerLine(float offset, float span, float count) {
  float paneSpan = span / count;
  float nearest = clamp(floor(offset / paneSpan + 0.5), 1.0, count - 1.0);
  return abs(offset - nearest * paneSpan);
}

float mullionLight(vec2 panes, float mullion, vec2 offset, vec2 size) {
  float halfMullion = mullion / 2.0;
  float columnLight = panes.x > 1.0
    ? smoothstep(halfMullion - 0.5, halfMullion + 0.5, distanceToInnerLine(offset.x, size.x, panes.x))
    : 1.0;
  float rowLight = panes.y > 1.0
    ? smoothstep(halfMullion - 0.5, halfMullion + 0.5, distanceToInnerLine(offset.y, size.y, panes.y))
    : 1.0;
  return min(columnLight, rowLight);
}

float beamShapeAt(vec4 span, vec4 feet, vec4 look, vec3 panes, vec2 point) {
  float along = (point.y - span.x) / (span.y - span.x);
  if (along < 0.0 || along > 1.0) {
    return 0.0;
  }
  float left = mix(span.z, feet.x, along);
  float right = mix(span.w, feet.y, along);
  float inset = min(point.x - left, right - point.x);
  float softness = mix(look.y, look.w, along);
  float across = smoothstep(-softness, softness, inset);
  float lengthwise = look.x < 1.0 ? 1.0 - smoothstep(look.x, 1.0, along) : 1.0;
  float paneLight = mullionLight(
    panes.xy,
    look.z,
    vec2(point.x - left, point.y - span.x),
    vec2(right - left, span.y - span.x)
  );
  float spreadThin = panes.z > 0.0 ? min(1.0, panes.z / (right - left)) : 1.0;
  return across * lengthwise * paneLight * spreadThin;
}

vec3 addedLightAt(vec2 point, int ramp) {
  vec3 light = vec3(0.0);
  for (int lampNumber = 0; lampNumber < MAX_LAMPS; lampNumber++) {
    if (lampNumber >= lampCount) {
      break;
    }
    vec4 lamp = lamps[lampNumber];
    vec4 shape = lampShape[lampNumber];
    float reach = lampReach(lamp, shape, point);
    if (lights(lampRampMask[lampNumber], ramp)) {
      light.z += lampHaze[lampNumber] * lampFalloff(reach, shape.y);
      light.xy += lampLightAt(lamp, shape, reach) * vec2(1.0, shape.z);
    }
  }
  for (int beamNumber = 0; beamNumber < MAX_BEAMS; beamNumber++) {
    if (beamNumber >= beamCount) {
      break;
    }
    vec4 feet = beamFeet[beamNumber];
    float beamShape = beamShapeAt(beamSpans[beamNumber], feet, beamLook[beamNumber], beamPanes[beamNumber], point);
    if (lights(beamRampMask[beamNumber], ramp)) {
      light.z += beamHaze[beamNumber] * beamShape;
      light.xy += feet.z * beamShape * vec2(1.0, feet.w);
    }
  }
  return light;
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

  ivec2 worldPixel = nativePixel / DETAIL_SCALE;
  vec2 worldPixelCentre = vec2(worldPixel) + 0.5;
  float threshold = ditherThreshold(worldPixel);
  vec3 addedLight = addedLightAt(worldPixelCentre, ramp);
  float litShade = ditheredBand(float(baseShade) + ambient + addedLight.x, threshold);
  int shade = clamp(int(litShade), DEEPEST_SHADE, BRIGHTEST_SHADE);
  float tintBand = clamp(ditheredBand(addedLight.y, threshold), 0.0, WARM_TINT_BANDS) / WARM_TINT_BANDS;
  vec4 warmLight = paletteColour(GLOW_RAMP, WARM_LIGHT_SHADE);
  float rampWarmth = ((warmRampMask >> ramp) & 1) == 1 ? warmth : 0.0;
  vec4 warmed = mix(paletteColour(ramp, shade), warmLight, rampWarmth * tintBand);
  float hazeStep = clamp(ditheredBand(min(addedLight.z, 1.0) * HAZE_STEPS, threshold), 0.0, HAZE_STEPS);
  outColour = mix(warmed, paletteColour(GLOW_RAMP, HAZE_LIGHT_SHADE), hazeStep / HAZE_STEPS);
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
  lampShape: WebGLUniformLocation | null;
  lampHaze: WebGLUniformLocation | null;
  lampRampMask: WebGLUniformLocation | null;
  lampCount: WebGLUniformLocation | null;
  beamSpans: WebGLUniformLocation | null;
  beamFeet: WebGLUniformLocation | null;
  beamLook: WebGLUniformLocation | null;
  beamPanes: WebGLUniformLocation | null;
  beamRampMask: WebGLUniformLocation | null;
  beamHaze: WebGLUniformLocation | null;
  beamCount: WebGLUniformLocation | null;
  warmth: WebGLUniformLocation | null;
  warmRampMask: WebGLUniformLocation | null;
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
  readonly #lampShapes = new Float32Array(MAX_LAMPS * 4);
  readonly #lampHazes = new Float32Array(MAX_LAMPS);
  readonly #lampRampMasks = new Int32Array(MAX_LAMPS);
  readonly #beamSpans = new Float32Array(MAX_BEAMS * 4);
  readonly #beamFeet = new Float32Array(MAX_BEAMS * 4);
  readonly #beamLooks = new Float32Array(MAX_BEAMS * 4);
  readonly #beamPanes = new Float32Array(MAX_BEAMS * 3);
  readonly #beamRampMasks = new Int32Array(MAX_BEAMS);
  readonly #beamHazes = new Float32Array(MAX_BEAMS);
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
      lampShape: gl.getUniformLocation(this.#program, "lampShape"),
      lampHaze: gl.getUniformLocation(this.#program, "lampHaze"),
      lampRampMask: gl.getUniformLocation(this.#program, "lampRampMask"),
      lampCount: gl.getUniformLocation(this.#program, "lampCount"),
      beamSpans: gl.getUniformLocation(this.#program, "beamSpans"),
      beamFeet: gl.getUniformLocation(this.#program, "beamFeet"),
      beamLook: gl.getUniformLocation(this.#program, "beamLook"),
      beamPanes: gl.getUniformLocation(this.#program, "beamPanes"),
      beamRampMask: gl.getUniformLocation(this.#program, "beamRampMask"),
      beamHaze: gl.getUniformLocation(this.#program, "beamHaze"),
      beamCount: gl.getUniformLocation(this.#program, "beamCount"),
      warmth: gl.getUniformLocation(this.#program, "warmth"),
      warmRampMask: gl.getUniformLocation(this.#program, "warmRampMask"),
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
    if (lighting.beams.length > MAX_BEAMS) {
      throw new Error(
        `The renderer lights at most ${MAX_BEAMS} beams, not ${lighting.beams.length}`,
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
    gl.uniform1i(this.#uniforms.unlitRampMask, rampMask(UNLIT_RAMPS));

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
    const shapes = this.#lampShapes;
    values.fill(0);
    const rampMasks = this.#lampRampMasks;
    const lampHazes = this.#lampHazes;
    shapes.fill(1);
    rampMasks.fill(0);
    lampHazes.fill(0);
    lighting.lamps.forEach((lamp, index) => {
      values.set([lamp.x, lamp.y, lamp.radius, lamp.strength], index * 4);
      shapes.set([lamp.squash ?? 1, lamp.rim ?? 1, lamp.warmth ?? 1, lamp.ring ?? 0], index * 4);
      lampHazes[index] = lamp.haze ?? 0;
      rampMasks[index] = rampMask(lamp.lights ?? []);
    });
    const spans = this.#beamSpans;
    const feet = this.#beamFeet;
    const looks = this.#beamLooks;
    const panes = this.#beamPanes;
    const beamMasks = this.#beamRampMasks;
    spans.fill(0);
    feet.fill(0);
    looks.fill(0);
    panes.fill(0);
    beamMasks.fill(0);
    const beamHazes = this.#beamHazes;
    beamHazes.fill(0);
    lighting.beams.forEach((beam, index) => {
      spans.set([beam.top, beam.bottom, beam.topLeft, beam.topRight], index * 4);
      feet.set([beam.bottomLeft, beam.bottomRight, beam.strength, beam.warmth ?? 1], index * 4);
      looks.set(
        [
          beam.fadeStart ?? BEAM_FADE_START,
          beam.edgeSoftness ?? BEAM_EDGE_SOFTNESS,
          beam.panes?.mullion ?? 0,
          beam.endSoftness ?? beam.edgeSoftness ?? BEAM_EDGE_SOFTNESS,
        ],
        index * 4,
      );
      panes.set(
        [beam.panes?.columns ?? 1, beam.panes?.rows ?? 1, beam.sourceWidth ?? 0],
        index * 3,
      );
      beamMasks[index] = rampMask(beam.lights ?? []);
      beamHazes[index] = beam.haze ?? 0;
    });
    const gl = this.#gl;
    gl.useProgram(this.#program);
    gl.uniform1f(this.#uniforms.ambient, lighting.ambient);
    gl.uniform4fv(this.#uniforms.lamps, values);
    gl.uniform4fv(this.#uniforms.lampShape, shapes);
    gl.uniform1fv(this.#uniforms.lampHaze, lampHazes);
    gl.uniform1iv(this.#uniforms.lampRampMask, rampMasks);
    gl.uniform1i(this.#uniforms.lampCount, lighting.lamps.length);
    gl.uniform4fv(this.#uniforms.beamSpans, spans);
    gl.uniform4fv(this.#uniforms.beamFeet, feet);
    gl.uniform4fv(this.#uniforms.beamLook, looks);
    gl.uniform3fv(this.#uniforms.beamPanes, panes);
    gl.uniform1iv(this.#uniforms.beamRampMask, beamMasks);
    gl.uniform1fv(this.#uniforms.beamHaze, beamHazes);
    gl.uniform1i(this.#uniforms.beamCount, lighting.beams.length);
    gl.uniform1f(this.#uniforms.warmth, lighting.warmth.strength);
    gl.uniform1i(this.#uniforms.warmRampMask, rampMask(lighting.warmth.ramps));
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

function rampMask(ramps: readonly RampName[]): number {
  return ramps.reduce((mask, ramp) => mask | (1 << rampIndex(ramp)), 0);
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
