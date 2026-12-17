// SPDX-License-Identifier: Apache-2.0

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

// The base durations (`--ok-dur-instant` to `--ok-dur-slower`): the only milliseconds a transition is
// measured in. foundation.css declares the same five, and tests/unit/tokens.test.ts holds them equal.
export const DURATION_BASE_MS = {
  instant: 80,
  fast: 150,
  base: 200,
  slow: 300,
  slower: 500,
} as const;

// The beat between the members of a group that arrives together, and the longest a whole run may take.
export const STAGGER_STEP_MS = 30;
export const STAGGER_MAX_MS = 300;

// Every use-name points at a base, as it does in foundation.css; an exit is never longer than its
// enter. The three named exceptions are effects that are not a transition between two states: a
// ripple spreads over the whole control, a shake is a decaying oscillation and a drawn mark traces
// its path, so no base fits them.
export const DURATION_MS = {
  press: DURATION_BASE_MS.instant,
  hover: DURATION_BASE_MS.fast,
  popover: DURATION_BASE_MS.fast,
  menu: DURATION_BASE_MS.base,
  modal: DURATION_BASE_MS.slow,
  swapIn: DURATION_BASE_MS.base,
  swapOut: DURATION_BASE_MS.fast,
  nudge: DURATION_BASE_MS.base,
  switch: DURATION_BASE_MS.base,
  // The micro interaction dictionary and the morph: a mark that draws itself, the flash of a
  // result, how long a surface takes to grow, how fast its content leaves, and how long the content
  // waits for the frame (see lib/okui/micro.ts and lib/okui/morph.ts).
  check: DURATION_BASE_MS.base,
  flash: DURATION_BASE_MS.slow,
  morph: DURATION_BASE_MS.slow,
  morphOut: DURATION_BASE_MS.instant,
  morphDelay: STAGGER_STEP_MS,
  // The named exceptions.
  ripple: 800,
  shake: 450,
  draw: 350,
} as const;

export const DURATION = Object.fromEntries(
  Object.entries(DURATION_MS).map(([name, ms]) => [name, ms / 1000]),
) as { [Name in keyof typeof DURATION_MS]: number };

export const PRESS_SCALE = 0.97;
export const PRESS_SCALE_SURFACE = 0.985;
export const PRESS_SCALE_CHOICE = 0.92;

export const SPRING_PRESS = { type: "spring", stiffness: 600, damping: 35, mass: 0.8 } as const;
export const SPRING_SWAP = { type: "spring", stiffness: 400, damping: 32, mass: 1 } as const;

// Sliders. A dragged handle follows the pointer on a critically damped spring, so it never
// rebounds off an end (a spring option has no `type`, which `useSpring` does not take). The bounce
// is the grab and the release of a thumb; the tilt is how loosely a value bubble leans with the
// speed of a drag; the snap settles a scale on its nearest tick without overshooting it.
export const SPRING_GLIDE = { stiffness: 700, damping: 50, mass: 0.5 } as const;
export const SPRING_BOUNCE = { type: "spring", stiffness: 500, damping: 14, mass: 0.7 } as const;
export const SPRING_TILT = { stiffness: 260, damping: 22, mass: 0.4 } as const;
export const SPRING_PANEL = { type: "spring", stiffness: 420, damping: 40, mass: 0.5 } as const;
export const SPRING_SNAP = { type: "spring", stiffness: 500, damping: 40, mass: 0.6 } as const;
