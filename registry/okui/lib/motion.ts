// SPDX-License-Identifier: Apache-2.0

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export const DURATION_MS = {
  press: 120,
  hover: 150,
  popover: 180,
  menu: 200,
  modal: 300,
  ripple: 800,
  swapIn: 180,
  swapOut: 120,
  shake: 450,
  draw: 350,
  nudge: 200,
  switch: 200,
} as const;

export const DURATION = Object.fromEntries(
  Object.entries(DURATION_MS).map(([name, ms]) => [name, ms / 1000]),
) as { [Name in keyof typeof DURATION_MS]: number };

export const PRESS_SCALE = 0.97;
export const PRESS_SCALE_SURFACE = 0.985;
export const PRESS_SCALE_CHOICE = 0.92;

export const SPRING_PRESS = { type: "spring", stiffness: 600, damping: 35, mass: 0.8 } as const;
export const SPRING_SWAP = { type: "spring", stiffness: 400, damping: 32, mass: 1 } as const;
