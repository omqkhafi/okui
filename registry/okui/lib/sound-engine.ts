// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the beUI sound engine (https://beui.dev/sounds, source at
// https://github.com/starc007/ui-components).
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

// Every OKUI sound is a short recipe played with Web Audio at the moment it is asked for: no
// audio file is downloaded, so the library weighs a few kilobytes of source and costs nothing
// until a sound plays. A recipe is built the way a real tap sounds: a contact click (a
// millisecond of filtered noise), a body that rings at a few partials of a material and settles
// in pitch, and a little of a small room behind it.
//
// Nothing here runs on the server, and nothing plays before the person has used the page: the
// audio context is created by the first sound that is asked for after a user gesture, and a
// sound asked for while the context cannot run is dropped, never queued.

/** Options for one play of a sound. */
export interface PlayOptions {
  /** 0 to 1, multiplied with the volume of the provider. */
  volume?: number;
  /** Pitch multiplier; 1 is the designed pitch. */
  pitch?: number;
}

/** Where a sound renders: the live context, or an offline one. */
export interface SoundTarget {
  context: BaseAudioContext;
  destination: AudioNode;
  /** Start time on the context clock, in seconds. */
  when: number;
  volume: number;
  pitch: number;
}

/** A plain oscillator with an attack, a decay and an optional glide. */
export interface ToneSpec {
  type?: OscillatorType;
  /** Start frequency in Hz. */
  freq: number;
  /** End frequency in Hz; glides from `freq` over `glide`. */
  to?: number;
  /** Glide time in seconds; defaults to the attack plus the decay. */
  glide?: number;
  /** Starts this many times higher and settles to `freq` in about 15 ms, like a struck object. */
  bend?: number;
  /** Delay from the start of the sound, in seconds. */
  at?: number;
  /** Fade-in time in seconds. */
  attack?: number;
  /** Time to fade to silence after the attack, in seconds. */
  decay: number;
  gain: number;
}

/** A burst of filtered white noise. */
export interface NoiseSpec {
  filter?: BiquadFilterType;
  /** Filter frequency in Hz. */
  freq: number;
  /** End filter frequency in Hz; sweeps from `freq` over the decay. */
  to?: number;
  q?: number;
  at?: number;
  attack?: number;
  decay: number;
  gain: number;
}

/** The contact of a tap: a few milliseconds of band-passed noise with an instant attack. */
export interface ClickSpec {
  /** Band center in Hz: 1-2 kHz is a soft knock, 3-5 kHz a crisp click. */
  freq: number;
  /** Band width; higher is narrower and more tonal. */
  q?: number;
  at?: number;
  decay?: number;
  gain: number;
}

/** How a material rings: partials as [frequency ratio, level], and how fast high ones die. */
export interface Material {
  partials: readonly (readonly [ratio: number, level: number])[];
  /** Higher partials decay in `decay / ratio ** damping`; wood is high, metal low. */
  damping: number;
}

// Partial ratios follow the modes of small struck objects: a free bar for wood and metal, a cup
// for glass, a tuned bar for the mallet.
export const MATERIALS = {
  wood: {
    partials: [
      [1, 1],
      [2.76, 0.3],
      [5.4, 0.08],
    ],
    damping: 1.3,
  },
  plastic: {
    partials: [
      [1, 1],
      [2.43, 0.4],
      [4.86, 0.14],
    ],
    damping: 0.9,
  },
  glass: {
    partials: [
      [1, 1],
      [2.32, 0.42],
      [4.25, 0.2],
      [6.63, 0.08],
    ],
    damping: 0.55,
  },
  metal: {
    partials: [
      [1, 1],
      [2.76, 0.5],
      [5.4, 0.26],
      [8.93, 0.1],
    ],
    damping: 0.4,
  },
  mallet: {
    partials: [
      [1, 1],
      [3.99, 0.2],
      [9.14, 0.05],
    ],
    damping: 0.8,
  },
  bell: {
    partials: [
      [1, 1],
      [2.0, 0.34],
      [2.76, 0.2],
      [5.4, 0.07],
    ],
    damping: 0.5,
  },
} satisfies Record<string, Material>;

/** A struck object: one partial per mode of its material, each with its own decay. */
export interface StrikeSpec {
  /** Fundamental in Hz. */
  freq: number;
  /** A name from `MATERIALS` or your own partials. Default: "plastic". */
  material?: keyof typeof MATERIALS | Material;
  /** Starts this many times higher and settles in about 15 ms. Default: 1.01. */
  bend?: number;
  at?: number;
  /** Time for the fundamental to fade to silence, in seconds. */
  decay: number;
  gain: number;
}

/** The layers a recipe adds to a sound. */
export interface Voice {
  tone(spec: ToneSpec): void;
  noise(spec: NoiseSpec): void;
  click(spec: ClickSpec): void;
  strike(spec: StrikeSpec): void;
}

/** A playable sound. */
export interface Sound {
  /** Length in seconds; the room tail rings a little past it. */
  duration: number;
  /** Plays the sound now. Does nothing on the server, before the first user gesture and while sounds are off. */
  play(options?: PlayOptions): void;
  /** Schedules the sound on any context; `play` uses the live one. */
  render(target: SoundTarget): void;
}

export interface SoundRecipe {
  /** Length in seconds; the room tail rings a little past it. */
  duration: number;
  /** Random pitch spread per play (0.04 is plus or minus 4%), so repeats do not sound stamped. */
  vary?: number;
  /** How much of the small room the sound is played in, 0 (dry) to 1. Default: 0.12. */
  room?: number;
  /** Adds the layers of the sound to the voice on each play. */
  build: (voice: Voice) => void;
}

// The sum of a sound's voices stays well under clipping at volume 1.
const MASTER_GAIN = 0.16;
const SILENT = 0.0001;
// Time a strike or a bend takes to settle onto its pitch.
const SETTLE = 0.015;
// The shortest time between two plays of the same sound, so a held key or a dragged slider
// cannot stack a hundred voices.
const MIN_GAP = 0.03;

// ---------------------------------------------------------------------------------------------
// The shared audio context and the page-wide settings
// ---------------------------------------------------------------------------------------------

type AudioContextConstructor = typeof AudioContext;

let context: AudioContext | null = null;
let master: GainNode | null = null;
const settings = { enabled: true, volume: 1 };

/**
 * Sets the page-wide switch and level that every sound obeys, `play()` called outside React
 * included. `SoundProvider` calls this for you.
 */
export function configureSound(next: { enabled?: boolean; volume?: number }) {
  if (next.enabled !== undefined) settings.enabled = next.enabled;
  if (next.volume !== undefined) settings.volume = Math.min(1, Math.max(0, next.volume));
  if (master) master.gain.value = settings.volume;
}

/** The page-wide settings now in force. */
export function getSoundSettings(): Readonly<typeof settings> {
  return settings;
}

/** True when the person has used the page, the earliest a browser lets a sound play. */
function userHasActed() {
  if (typeof navigator === "undefined") return false;
  // Browsers without the API decide by themselves: a context that cannot run stays suspended and
  // the sound is dropped below.
  return navigator.userActivation?.hasBeenActive ?? true;
}

/**
 * The shared context, created on first use and resumed if the browser suspended it. Null on the
 * server, in browsers without Web Audio, while sounds are off, at volume zero, and before the
 * person has used the page.
 */
export function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || !settings.enabled || settings.volume <= 0) return null;
  if (!context) {
    if (!userHasActed()) return null;
    const Constructor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
    if (!Constructor) return null;
    context = new Constructor();
  }
  if (context.state === "suspended") void context.resume().catch(() => undefined);
  return context;
}

/**
 * Gets the context ready on the person's first press, key or touch, so that the first sound they
 * ask for is not lost to a browser that starts a new context suspended. Call it once; it removes
 * itself after the first gesture. `SoundProvider` calls it for you.
 */
export function prepareSound() {
  if (typeof window === "undefined") return () => {};
  const events = ["pointerdown", "keydown", "touchend"] as const;
  const ready = () => {
    stop();
    getAudioContext();
  };
  const stop = () => {
    for (const name of events) window.removeEventListener(name, ready, true);
  };
  for (const name of events) window.addEventListener(name, ready, { capture: true, passive: true });
  return stop;
}

function audioOutput(live: AudioContext): AudioNode {
  if (master?.context !== live) {
    master = live.createGain();
    master.gain.value = settings.volume;
    master.connect(live.destination);
  }
  return master;
}

// ---------------------------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------------------------

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

/** One second of white noise per context, shared by every noise voice. */
export function noiseBuffer(ctx: BaseAudioContext) {
  let buffer = noiseBuffers.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffers.set(ctx, buffer);
  }
  return buffer;
}

// A small, soft room: 8 early reflections, then a diffuse tail that falls 60 dB in 0.3 s and
// darkens as it fades, the way air and soft walls absorb highs first. Made once per context.
const ROOM_LENGTH = 0.3;
// The convolver's equal-power normalization leaves the room about 15 dB under the dry sound; this
// brings `room: 0.12` to a tail that is heard only as space.
const ROOM_GAIN = 6;
const roomBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

function roomBuffer(ctx: BaseAudioContext) {
  let buffer = roomBuffers.get(ctx);
  if (!buffer) {
    const rate = ctx.sampleRate;
    const length = Math.ceil(ROOM_LENGTH * rate);
    buffer = ctx.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let smooth = 0;
      for (let i = Math.floor(0.004 * rate); i < length; i++) {
        const t = i / rate;
        // A one-pole low-pass whose cutoff closes over the tail.
        const brightness = 0.7 * Math.exp(-t / 0.08) + 0.08;
        smooth += brightness * (Math.random() * 2 - 1 - smooth);
        data[i] = smooth * Math.exp(-t / 0.043);
      }
      for (let reflection = 0; reflection < 8; reflection++) {
        const at = Math.floor((0.005 + Math.random() * 0.022) * rate);
        data[at] = (data[at] ?? 0) + (Math.random() < 0.5 ? -1 : 1) * (0.5 - reflection * 0.05);
      }
    }
    roomBuffers.set(ctx, buffer);
  }
  return buffer;
}

// One convolver per output node, shared by every play: building one is the expensive part and
// sending to it is cheap.
const rooms = new WeakMap<AudioNode, ConvolverNode>();

function roomFor(ctx: BaseAudioContext, destination: AudioNode) {
  let room = rooms.get(destination);
  if (!room) {
    room = ctx.createConvolver();
    room.buffer = roomBuffer(ctx);
    room.connect(destination);
    rooms.set(destination, room);
  }
  return room;
}

/** A linear attack to `peak`, then an exponential fall to silence. */
function envelope(param: AudioParam, start: number, attack: number, decay: number, peak: number) {
  param.setValueAtTime(0, start);
  param.linearRampToValueAtTime(Math.max(peak, SILENT), start + attack);
  param.exponentialRampToValueAtTime(SILENT, start + attack + decay);
}

function voiceFor(target: SoundTarget, output: AudioNode): Voice {
  const { context: ctx, when, pitch } = target;
  // Partials above this only add hiss on small speakers, or alias near Nyquist.
  const ceiling = Math.min(12000, ctx.sampleRate * 0.45);

  const tone: Voice["tone"] = ({
    type = "sine",
    freq,
    to,
    glide,
    bend,
    at = 0,
    attack = 0.002,
    decay,
    gain,
  }) => {
    const start = when + at;
    const oscillator = ctx.createOscillator();
    const amp = ctx.createGain();
    oscillator.type = type;
    const base = freq * pitch;
    oscillator.frequency.setValueAtTime(base * (bend ?? 1), start);
    if (bend !== undefined) oscillator.frequency.exponentialRampToValueAtTime(base, start + SETTLE);
    if (to !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(
        to * pitch,
        start + Math.max(glide ?? attack + decay, SETTLE),
      );
    }
    envelope(amp.gain, start, attack, decay, gain);
    oscillator.connect(amp).connect(output);
    oscillator.start(start);
    oscillator.stop(start + attack + decay + 0.02);
  };

  const noise: Voice["noise"] = ({
    filter = "bandpass",
    freq,
    to,
    q = 1,
    at = 0,
    attack = 0.002,
    decay,
    gain,
  }) => {
    const start = when + at;
    const source = ctx.createBufferSource();
    const shape = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    source.buffer = noiseBuffer(ctx);
    shape.type = filter;
    shape.Q.value = q;
    shape.frequency.setValueAtTime(freq * pitch, start);
    if (to !== undefined) {
      shape.frequency.exponentialRampToValueAtTime(to * pitch, start + attack + decay);
    }
    envelope(amp.gain, start, attack, decay, gain);
    source.connect(shape).connect(amp).connect(output);
    // A random offset into the buffer keeps each burst a little different.
    source.start(start, Math.random() * 0.5);
    source.stop(start + attack + decay + 0.02);
  };

  return {
    tone,
    noise,
    click({ freq, q = 2, at = 0, decay = 0.005, gain }) {
      // A little spread on the band, so no two contacts are identical.
      noise({ freq: freq * (0.94 + Math.random() * 0.12), q, at, attack: 0.0005, decay, gain });
    },
    strike({ freq, material = "plastic", bend = 1.01, at = 0, decay, gain }) {
      const { partials, damping } = typeof material === "string" ? MATERIALS[material] : material;
      for (const [ratio, level] of partials) {
        if (freq * ratio * pitch * bend > ceiling) continue;
        tone({
          // Real objects are never perfectly tuned; a hair of detune per partial.
          freq: freq * ratio * (1 + (Math.random() * 2 - 1) * 0.003),
          bend,
          at,
          attack: 0.001,
          decay: decay / ratio ** damping,
          gain: gain * level,
        });
      }
    },
  };
}

/** Turns a recipe into a playable sound. */
export function defineSound({ duration, vary = 0, room = 0.12, build }: SoundRecipe): Sound {
  let lastPlay = Number.NEGATIVE_INFINITY;

  const render = (target: SoundTarget) => {
    const { context: ctx, destination } = target;
    const output = ctx.createGain();
    output.gain.value = MASTER_GAIN * target.volume;
    output.connect(destination);
    if (room > 0) {
      const send = ctx.createGain();
      send.gain.value = room * ROOM_GAIN;
      output.connect(send).connect(roomFor(ctx, destination));
    }
    build(voiceFor(target, output));
  };

  return {
    duration,
    render,
    play({ volume = 1, pitch = 1 } = {}) {
      if (volume <= 0) return;
      const live = getAudioContext();
      // A context the browser has not let run yet would hold the sound and play it late, all at
      // once, when the person finally acts. A sound that cannot be heard now is not played.
      if (!live || live.state !== "running") return;
      if (live.currentTime - lastPlay < MIN_GAP) return;
      lastPlay = live.currentTime;
      const spread = vary ? 1 + (Math.random() * 2 - 1) * vary : 1;
      render({
        context: live,
        destination: audioOutput(live),
        when: live.currentTime + 0.005,
        volume,
        pitch: pitch * spread,
      });
    },
  };
}
