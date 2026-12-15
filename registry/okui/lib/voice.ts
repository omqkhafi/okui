// SPDX-License-Identifier: Apache-2.0

// What a voice visual needs that is not drawing: the states, the colors, the level of an analyser
// and how a state moves the picture. Nothing here touches the DOM, except `readInk`.

export type VoiceState = "idle" | "listening" | "speaking" | "processing";
export type VoiceType = "orb" | "ring" | "mono";
export type Rgb = readonly [number, number, number];
export type VoiceColors = readonly [string, string, string];

/** The mood of what is said: -1 is as negative as it gets, 1 as positive, 0 none. */
export type VoiceEmotion = number | "positive" | "negative" | "neutral";

export const VOICE_STATES: readonly VoiceState[] = ["idle", "listening", "speaking", "processing"];

/** Pigment, highlight and shadow of the orb. */
export const ORB_COLORS: VoiceColors = ["#e8754d", "#ffe0ac", "#346b52"];
/** The three lights the strands of the ring pass through. */
export const RING_COLORS: VoiceColors = ["#ff965a", "#be50ff", "#3c84ff"];

export const GREEN: Rgb = [0.18, 0.74, 0.43];
export const RED: Rgb = [0.92, 0.26, 0.26];

export const clamp01 = (value: number) =>
  Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
export const clampSigned = (value: number) =>
  Number.isFinite(value) ? Math.min(1, Math.max(-1, value)) : 0;

/** Moves `current` toward `target`, the same way at any frame rate. `rate` is per second. */
export function ease(current: number, target: number, seconds: number, rate: number) {
  return current + (target - current) * (1 - Math.exp(-rate * Math.max(0, seconds)));
}

export function emotionValue(emotion: VoiceEmotion | undefined) {
  if (emotion === "positive") return 1;
  if (emotion === "negative") return -1;
  if (emotion === "neutral" || emotion === undefined) return 0;
  return clampSigned(emotion);
}

const parsed = new Map<string, Rgb>();

/** `#RGB` or `#RRGGBB` as three numbers from 0 to 1. Throws on anything else. */
export function parseColor(hex: string): Rgb {
  const cached = parsed.get(hex);
  if (cached) return cached;
  const short = /^#([\da-f])([\da-f])([\da-f])$/i.exec(hex);
  const long = short ? `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}` : hex;
  if (!/^#[\da-f]{6}$/i.test(long)) throw new Error("Voice colors must be #RGB or #RRGGBB.");
  const value = Number.parseInt(long.slice(1), 16);
  const color: Rgb = [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
  parsed.set(hex, color);
  return color;
}

/** Leans a color toward green for a positive mood and red for a negative one. */
export function tint(color: Rgb, emotion: number): Rgb {
  const amount = Math.min(1, Math.abs(emotion)) * 0.72;
  if (amount === 0) return color;
  const to = emotion > 0 ? GREEN : RED;
  return [
    color[0] + (to[0] - color[0]) * amount,
    color[1] + (to[1] - color[1]) * amount,
    color[2] + (to[2] - color[2]) * amount,
  ];
}

/** The loudness of one frame of an analyser's time-domain bytes, from 0 to 1. */
export function rmsLevel(samples: ArrayLike<number>) {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let index = 0; index < samples.length; index++) {
    const centered = (samples[index]! - 128) / 128;
    sum += centered * centered;
  }
  return clamp01(Math.sqrt(sum / samples.length) * 3);
}

export type VoiceGoal = {
  /** How far the picture swells, from 0 to 1. */
  level: number;
  /** How fast it moves, as a share of the normal pace. */
  pace: number;
  /** 0 spread out, 1 gathered in one steady turn: what thinking looks like. */
  focus: number;
};

/** Where a state wants the picture to be, given the loudness of the voice and the time. */
export function stateGoal(state: VoiceState, voice: number, seconds: number): VoiceGoal {
  switch (state) {
    case "idle":
      return { level: 0, pace: 0.7, focus: 0 };
    case "speaking":
      return { level: Math.min(1, voice * 1.15), pace: 1.15, focus: 0 };
    case "processing":
      return { level: 0.3 + 0.08 * Math.sin(seconds * 3), pace: 2.2, focus: 1 };
    default:
      return { level: voice, pace: 1, focus: 0 };
  }
}

let probe: CanvasRenderingContext2D | null | undefined;

/** Whether a color is light: text of this color sits on a dark page. */
export const isLight = (color: Rgb) =>
  0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2] > 0.5;

/** The text color of an element as three numbers, whatever syntax the style sheet wrote it in. */
export function readInk(element: Element): Rgb {
  const color = getComputedStyle(element).color;
  if (probe === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    probe = canvas.getContext("2d", { willReadFrequently: true });
  }
  if (!probe) return [1, 1, 1];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000000";
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const data = probe.getImageData(0, 0, 1, 1).data;
  return [data[0]! / 255, data[1]! / 255, data[2]! / 255];
}
