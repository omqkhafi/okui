// SPDX-License-Identifier: Apache-2.0
// The light of a Wave, drawn on a canvas over the screens: colors that run along an uneven front
// with a pale crest, small glints that travel with it, a line of color where it meets the edges, and
// a glow that gathers where the person pressed.

type Point = { x: number; y: number };

type WaveFrame = {
  /** The center of the circle that makes the front, and its radius now, in CSS pixels. */
  center: Point;
  radius: number;
  /** Seconds since the wave was sent. */
  time: number;
  /** How strong the light is, 0 to 1. */
  energy: number;
  /** Where the person pressed, and how much light has gathered there, 0 to 1. */
  press: Point;
  gather: number;
};

const VERTEX = `attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }`;

const FRAGMENT = `precision highp float;
uniform vec2 uSize;
uniform float uScale;
uniform vec2 uCenter;
uniform vec2 uPress;
uniform float uRadius;
uniform float uTime;
uniform float uEnergy;
uniform float uGather;
uniform float uCorner;
uniform vec3 uColors[4];

vec3 palette(float turn) {
  float x = fract(turn) * 4.0;
  float m = smoothstep(0.0, 1.0, fract(x));
  if (x < 1.0) return mix(uColors[0], uColors[1], m);
  if (x < 2.0) return mix(uColors[1], uColors[2], m);
  if (x < 3.0) return mix(uColors[2], uColors[3], m);
  return mix(uColors[3], uColors[0], m);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float boxDistance(vec2 p, vec2 half_, float corner) {
  vec2 q = abs(p) - half_ + corner;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
}

float over(float a, float b) {
  return a + b * (1.0 - a);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;
  vec2 q = p - uCenter;
  vec2 middle = uSize * 0.5 - uCenter;
  bool ring = all(greaterThan(uCenter, vec2(0.0))) && all(lessThan(uCenter, uSize));

  // The angle is measured from the middle of the box, so where it wraps is out of sight. A ring has
  // no such side, so it repeats a whole number of times around.
  float angle = ring ? atan(q.y, q.x) : atan(middle.x * q.y - middle.y * q.x, dot(middle, q));
  float along = ring ? angle * 120.0 : angle * uRadius;
  float bend = ring
    ? 9.0 * sin(3.0 * angle + uTime * 5.0) + 6.0 * sin(5.0 * angle - uTime * 7.0)
    : 11.0 * sin(along * 0.021 + uTime * 5.0) + 7.0 * sin(along * 0.046 - uTime * 7.0);
  float d = length(q) - uRadius + bend;

  float band = d > 0.0 ? pow(max(1.0 - d / 56.0, 0.0), 3.0) : pow(max(1.0 + d / 170.0, 0.0), 2.2);
  float turn = ring ? angle / 3.14159265 : along * 0.0022;
  vec3 color = palette(turn + uTime * 0.4 + d * 0.0018);
  color = mix(color, vec3(1.0), 0.6 * exp(-pow((d + 6.0) / 13.0, 2.0)));
  float alpha = band * 0.78 * uEnergy;

  float inset = max(-boxDistance(p - uSize * 0.5, uSize * 0.5, uCorner), 0.0);
  float passed = 1.0 - smoothstep(-60.0, 20.0, d);
  float edge = (0.55 * exp(-pow(inset / 11.0, 2.0)) + 0.6 * (1.0 - smoothstep(0.5, 1.8, inset)))
    * passed * uEnergy;
  color = mix(color, palette(turn * 2.0 - uTime * 0.3), edge / (edge + alpha + 0.001));
  alpha = over(alpha, edge);

  // Glints: one in a few cells of a grid that travels with the front.
  vec2 grid = vec2(along, d + uTime * 28.0) / 17.0;
  vec2 cell = floor(grid);
  float chance = hash(cell);
  if (chance > 0.88) {
    vec2 spot = 0.2 + 0.6 * vec2(hash(cell + 1.7), hash(cell + 5.3));
    float near = exp(-pow((d + 24.0) / 74.0, 2.0));
    float twinkle = 0.55 + 0.45 * sin(uTime * 15.0 + chance * 90.0);
    float glint = (1.0 - smoothstep(0.5, 1.9, length(fract(grid) - spot) * 17.0))
      * twinkle * near * uEnergy;
    color = mix(color, mix(palette(chance * 7.0), vec3(1.0), 0.55), glint);
    alpha = over(alpha, glint);
  }

  float glow = exp(-pow(length(p - uPress) / 36.0, 2.0)) * uGather * 0.85;
  color = mix(color, palette(uTime * 1.6), glow / (glow + alpha + 0.001));
  alpha = over(alpha, glow);

  gl_FragColor = vec4(color * alpha, alpha);
}`;

type Painter = {
  gl: WebGLRenderingContext;
  uniform: (name: string) => WebGLUniformLocation | null;
};

// One program per canvas: the canvas keeps its context for as long as it lives.
const painters = new WeakMap<HTMLCanvasElement, Painter | null>();

function painterOf(canvas: HTMLCanvasElement): Painter | null {
  const known = painters.get(canvas);
  if (known !== undefined) return known;
  const gl = canvas.getContext("webgl", { antialias: false });
  const program = gl?.createProgram();
  let painter: Painter | null = null;
  if (gl && program) {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      // One triangle that covers the whole canvas.
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(program, "at");
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      painter = { gl, uniform: (name) => gl.getUniformLocation(program, name) };
    }
  }
  painters.set(canvas, painter);
  return painter;
}

/** Any CSS color as red, green and blue out of 1: the browser paints a dot of it and reads it. */
function channels(colors: string[]) {
  const dot = document.createElement("canvas");
  dot.width = 1;
  dot.height = 1;
  const context = dot.getContext("2d", { willReadFrequently: true });
  return colors.flatMap((color) => {
    if (!context) return [0.5, 0.5, 0.5];
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data;
    return [red / 255, green / 255, blue / 255];
  });
}

/**
 * Gets a canvas ready for one wave and returns what draws a frame of it, or null where the browser
 * gives no WebGL. `colors` are the four colors of the wave, as CSS colors.
 */
function waveLight(canvas: HTMLCanvasElement, colors: string[], corner: number) {
  const painter = painterOf(canvas);
  if (!painter || painter.gl.isContextLost()) return null;
  const { gl, uniform } = painter;
  const width = canvas.offsetWidth;
  const height = canvas.offsetHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(uniform("uSize"), width, height);
  gl.uniform1f(uniform("uScale"), scale);
  gl.uniform1f(uniform("uCorner"), corner);
  gl.uniform3fv(uniform("uColors"), channels(colors));
  const at = {
    center: uniform("uCenter"),
    press: uniform("uPress"),
    radius: uniform("uRadius"),
    time: uniform("uTime"),
    energy: uniform("uEnergy"),
    gather: uniform("uGather"),
  };
  return (frame: WaveFrame) => {
    gl.uniform2f(at.center, frame.center.x, frame.center.y);
    gl.uniform2f(at.press, frame.press.x, frame.press.y);
    gl.uniform1f(at.radius, frame.radius);
    gl.uniform1f(at.time, frame.time);
    gl.uniform1f(at.energy, frame.energy);
    gl.uniform1f(at.gather, frame.gather);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export { waveLight };
export type { WaveFrame };
