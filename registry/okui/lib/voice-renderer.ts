// SPDX-License-Identifier: Apache-2.0
//
// The orb surface and its renderer are adapted from the beUI Voice Orb (https://beui.dev/components/agents/voice-orb).
//
// MIT License
//
// Copyright (c) 2026 Saurabh Chauhan
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

// Draws a voice on a canvas with WebGL, and nothing else: it owns the GPU resources and the draw
// schedule, never an audio source. The orb is a grainy liquid sphere; the ring is a few thin strands
// of light that open with the voice; the mono ring is the same in one ink with no glow.

import type { Rgb } from "@/lib/okui/voice";

export type VoiceFrame = {
  /** The voice level after smoothing, 0 to 1. */
  activity: number;
  /** How fast the picture moves: the speed you set times the pace of the state. */
  speed: number;
  /** 0 to 1: the strands gather and turn together. */
  focus: number;
  /** -1 to 1: which way the picture leans, as the screen shows it. */
  direction: number;
  /** Three colors after the mood has been laid over them. */
  palette: readonly [Rgb, Rgb, Rgb];
  /** 1 for light around the strands, 0 for none. */
  glow: number;
  /** False holds the surface still: it is drawn once and again only when something changes. */
  animated: boolean;
};

export type VoiceKind = "orb" | "ring";

const VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

// A breathing silhouette surrounds an advected liquid field. Voice energy
// opens the folds and ripples the rim; screen-space grain stays stationary.
const ORB = `
precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_activity;
uniform float u_focus;
uniform float u_dir;
uniform vec3 u_base;
uniform vec3 u_light;
uniform vec3 u_dark;

float hash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
                 mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                 mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) {
  return noise(p) * 0.57 + noise(p * 2.03 + 7.2) * 0.28 + noise(p * 4.07 + 3.1) * 0.15;
}
void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  p.x += u_dir * 0.05 * (0.5 + u_activity);
  float t = u_time * 0.38;
  float angle = atan(p.y, p.x);
  float breath = sin(u_time * 1.4) * 0.008;
  float ripple = sin(angle * 3.0 + t * 2.1) * 0.55
               + sin(angle * 5.0 - t * 1.7) * 0.30
               + sin(angle * 2.0 + t) * 0.15;
  ripple *= 1.0 + max(0.0, cos(angle) * u_dir) * 1.2;
  p /= 0.91 + breath + u_activity * 0.025
       + ripple * (0.004 + u_activity * 0.024);
  float r2 = dot(p, p);
  float aa = 3.0 / min(u_resolution.x, u_resolution.y);
  float alpha = 1.0 - smoothstep(1.0 - aa, 1.0, r2);
  if (alpha <= 0.0) { gl_FragColor = vec4(0.0); return; }
  vec3 normal = vec3(p, sqrt(max(0.0, 1.0 - r2)));
  vec3 flow = vec3(normal.xy * 1.65, normal.z * 1.4);
  flow.xy += vec2(sin(normal.y * 2.6 + t), cos(normal.x * 2.3 - t * 0.8))
             * (0.25 + u_activity * 0.22 + u_focus * 0.16);
  vec3 warp = vec3(noise(flow + vec3(0.0, t, t * 0.3)),
                   noise(flow + vec3(4.7, -t * 0.7, t)),
                   noise(flow + vec3(t * 0.5, 9.2, -t))) - 0.5;
  float pigment = fbm(flow + warp * 1.4 + vec3(t * 0.3, -t * 0.2, t * 0.4));
  float fold = normal.x * 0.50 + normal.y * 0.32
             + sin(normal.y * 2.6 - t) * 0.30 + (pigment - 0.5) * 0.65;
  float shadow = smoothstep(-0.30, 0.42, fold);
  vec3 color = mix(u_dark, u_base, shadow);
  color = mix(color, u_light, smoothstep(0.40, 0.82, pigment) * 0.34);
  float diffuse = max(0.0, dot(normal, normalize(vec3(-0.4, 0.65, 1.0))));
  color *= 0.64 + 0.46 * diffuse;
  float shine = exp(-pow((fold + 0.06) * 8.0, 2.0)) * pow(normal.z, 0.65);
  float innerLight = exp(-pow((fold - 0.28) * 4.0, 2.0)) * normal.z;
  color = mix(color, u_light, innerLight * (0.18 + u_activity * 0.16));
  color = mix(color, mix(u_light, vec3(1.0), 0.55), shine * 0.78);
  float gleam = pow(max(0.0, dot(normal, normalize(vec3(-0.45, 0.55, 1.0)))), 24.0);
  color += gleam * 0.16;
  float rim = pow(1.0 - normal.z, 3.0);
  color = mix(color, u_light, rim * (0.36 + 0.25 * max(0.0, -normal.x)));
  float grain = hash(vec3(gl_FragCoord.xy, 1.0)) - 0.5;
  color += grain * 0.032;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), alpha);
}
`;

// Three strands at about the same radius, each bent by a few waves that turn at their own pace.
// The voice grows the waves; thinking gathers the strands and sends a bright head round them;
// a direction moves the centre and grows the waves on that side. Color runs round the ring.
const RING = `
precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_activity;
uniform float u_focus;
uniform float u_dir;
uniform float u_glow;
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
void main() {
  float side = min(u_resolution.x, u_resolution.y);
  vec2 p = (gl_FragCoord.xy * 2.0 - u_resolution) / side;
  p.x -= u_dir * 0.07 * (0.35 + u_activity);
  float px = 2.0 / side;
  float r = length(p);
  float a = atan(p.y, p.x);
  float lean = cos(a) * u_dir;
  float comet = pow(0.5 + 0.5 * cos(a - u_time * 2.6), 5.0) * u_focus;
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float spin = u_time * (0.5 + 0.18 * fi) * (1.0 + u_focus * 1.2);
    float amp = (0.012 + u_activity * 0.09) * (1.0 + lean * 0.9) * (1.0 - u_focus * 0.6);
    float wave = sin(a * 3.0 + spin + fi * 2.1) * 0.5
               + sin(a * 5.0 - spin * 1.3 + fi * 3.7) * 0.3
               + sin(a * 2.0 + spin * 0.7 - fi * 1.3) * 0.2;
    float radius = 0.68 - fi * 0.022 * (1.0 - u_focus) + wave * amp + sin(u_time * 1.4 + fi) * 0.006;
    float d = abs(r - radius);
    float width = 0.0042 + 0.0016 * fi;
    float core = 1.0 - smoothstep(width, width + px * 1.5, d);
    float haze = exp(-d * d / (0.0016 + u_activity * 0.0026)) * u_glow;
    float strength = (core * (0.95 - 0.12 * fi) + haze * 0.62) * (1.0 + comet * 1.5);
    float k = 0.5 + 0.5 * sin(a + u_time * 0.5 + fi * 2.1);
    float m = 0.5 + 0.5 * sin(a * 2.0 - u_time * 0.4 + fi);
    vec3 color = mix(mix(u_c0, u_c1, k), u_c2, m);
    color = mix(color, vec3(1.0), core * 0.4 * u_glow);
    sum += color * strength;
    total += strength;
  }
  float alpha = clamp(total, 0.0, 1.0);
  vec3 color = sum / max(total, 0.0001);
  gl_FragColor = vec4(color * alpha, alpha);
}
`;

const UNIFORMS = {
  orb: ["u_resolution", "u_time", "u_activity", "u_focus", "u_dir", "u_base", "u_light", "u_dark"],
  ring: [
    "u_resolution",
    "u_time",
    "u_activity",
    "u_focus",
    "u_dir",
    "u_glow",
    "u_c0",
    "u_c1",
    "u_c2",
  ],
} as const;

/** Owns only GPU resources and draw scheduling; it never opens an audio source. */
export function createVoiceRenderer(
  canvas: HTMLCanvasElement,
  kind: VoiceKind,
  read: (seconds: number) => VoiceFrame,
  onError: (error: Error) => void,
) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: kind === "ring",
    powerPreference: "low-power",
  });
  if (!gl) throw new Error("WebGL is unavailable in this browser.");
  let disposed = false;
  let frame = 0;
  let elapsed = 0;
  let previous = 0;
  let visible = true;
  let lost = false;
  let failed = false;
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  let shaders: WebGLShader[] = [];
  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  let size = { width: canvas.clientWidth, height: canvas.clientHeight };

  const destroy = () => {
    if (buffer) gl.deleteBuffer(buffer);
    if (program) gl.deleteProgram(program);
    for (const shader of shaders) gl.deleteShader(shader);
    buffer = null;
    program = null;
    shaders = [];
  };
  const initialize = () => {
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Could not allocate a shader.");
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader) || "Could not compile the shader.");
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl.FRAGMENT_SHADER, kind === "orb" ? ORB : RING);
    program = gl.createProgram();
    if (!program) throw new Error("Could not allocate the program.");
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) || "Could not link the program.");
    gl.useProgram(program);
    buffer = gl.createBuffer();
    if (!buffer) throw new Error("Could not allocate the buffer.");
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const attribute = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
    uniforms = Object.fromEntries(
      UNIFORMS[kind].map((name) => [name, gl.getUniformLocation(program as WebGLProgram, name)]),
    );
  };

  const pause = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
  };
  const draw = (now: number) => {
    frame = 0;
    if (disposed || lost || !visible || document.hidden) {
      previous = 0;
      return;
    }
    try {
      const seconds = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
      const state = read(seconds);
      if (state.animated) elapsed += seconds * state.speed * (1 + state.activity * 0.6);
      previous = state.animated ? now : 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(size.width * dpr));
      const height = Math.max(1, Math.round(size.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uniforms.u_resolution ?? null, width, height);
      gl.uniform1f(uniforms.u_time ?? null, elapsed);
      gl.uniform1f(uniforms.u_activity ?? null, state.activity);
      gl.uniform1f(uniforms.u_focus ?? null, state.focus);
      gl.uniform1f(uniforms.u_dir ?? null, state.direction);
      const [first, second, third] = state.palette;
      if (kind === "orb") {
        gl.uniform3fv(uniforms.u_base ?? null, first);
        gl.uniform3fv(uniforms.u_light ?? null, second);
        gl.uniform3fv(uniforms.u_dark ?? null, third);
      } else {
        gl.uniform1f(uniforms.u_glow ?? null, state.glow);
        gl.uniform3fv(uniforms.u_c0 ?? null, first);
        gl.uniform3fv(uniforms.u_c1 ?? null, second);
        gl.uniform3fv(uniforms.u_c2 ?? null, third);
      }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (state.animated) frame = requestAnimationFrame(draw);
    } catch (error) {
      failed = true;
      pause();
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  };
  const requestDraw = () => {
    if (!disposed && !lost && !failed && visible && !document.hidden && !frame)
      frame = requestAnimationFrame(draw);
  };
  const visibility = () => {
    if (document.hidden) pause();
    else requestDraw();
  };
  const contextLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    pause();
  };
  const contextRestored = () => {
    try {
      destroy();
      initialize();
      lost = false;
      requestDraw();
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  };
  try {
    initialize();
  } catch (error) {
    destroy();
    throw error;
  }
  const resize = new ResizeObserver(([entry]) => {
    if (entry) size = { width: entry.contentRect.width, height: entry.contentRect.height };
    requestDraw();
  });
  resize.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) requestDraw();
    else pause();
  });
  intersection.observe(canvas);
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);
  document.addEventListener("visibilitychange", visibility);
  requestDraw();
  return {
    requestDraw,
    dispose: () => {
      disposed = true;
      pause();
      resize.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", contextRestored);
      document.removeEventListener("visibilitychange", visibility);
      destroy();
    },
  };
}
