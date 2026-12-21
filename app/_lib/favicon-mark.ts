// SPDX-License-Identifier: Apache-2.0
// The docs favicon is one letter of the wordmark at a time, on the same tile as the OKM mark:
// a white letter on a dark rounded square. The paths are the four shapes in `logo.tsx`, each
// shifted to the origin. They share one scale, the widest letter's, so the I stays a stem.

export const FAVICON_LETTERS = ["O", "K", "U", "I"] as const;

/** A letter of the OKUI wordmark. */
export type FaviconLetter = (typeof FAVICON_LETTERS)[number];

const LETTERS: Record<FaviconLetter, { width: number; height: number; d: string }> = {
  O: {
    width: 79.097,
    height: 72,
    d: "M67.608 70.666C64.77 71.555 61.291 72 57.191 72H22.033C16.413 72 11.996 71.182 8.789 69.551C5.576 67.921 3.289 65.472 1.926 62.204C0.64 58.937 0 54.896 0 50.082V21.796C0 17.059 0.64 13.102 1.926 9.918C3.206 6.651 5.456 4.202 8.669 2.571C11.875 0.857 16.33 0 22.033 0H57.191C61.341 0 64.814 0.47 67.608 1.405V14.404H78.426C78.876 16.614 79.097 19.076 79.097 21.796V50.082C79.097 53.472 78.749 56.481 78.052 59.111H67.608V70.666ZM25.525 60.245H53.819C56.785 60.245 59.073 59.472 60.676 57.918C62.368 56.365 63.211 54.245 63.211 51.551V20.327C63.211 17.961 62.368 15.957 60.676 14.327C58.997 12.612 56.709 11.755 53.819 11.755H25.525C22.629 11.755 20.303 12.529 18.542 14.082C16.774 15.635 15.887 17.716 15.887 20.327V51.551C15.887 54.329 16.736 56.488 18.421 58.041C20.183 59.51 22.553 60.245 25.525 60.245Z",
  },
  K: {
    width: 84.04,
    height: 72,
    d: "M0 58.122V14.163H15.893V30.823H22.636C24.239 30.823 25.563 30.62 26.609 30.221C27.655 29.822 28.618 29.175 29.499 28.294C31.748 26.045 34.315 23.238 37.204 19.866C40.094 16.495 42.901 13.041 45.632 9.512C48.44 5.9 50.848 2.731 52.857 0H72.362L67.425 7.224C65.176 9.55 62.767 12.078 60.201 14.809L52.616 22.876C50.125 25.443 47.882 27.73 45.873 29.739C43.864 31.666 42.382 33.072 41.418 33.953C43.586 34.676 45.55 35.601 47.318 36.722C49.162 37.844 51.412 39.492 54.061 41.659C56.069 43.262 57.996 44.91 59.84 46.595C61.766 48.281 63.971 50.29 66.462 52.615C69.269 55.182 71.918 57.07 74.408 58.274C76.899 59.478 78.984 60.239 80.669 60.562C82.437 60.885 83.559 61.044 84.04 61.044L81.632 70.796C81.392 71.037 80.669 71.278 79.465 71.518C78.261 71.842 76.538 72 74.288 72C70.353 72 66.943 71.195 64.054 69.592C61.164 67.989 58.313 65.822 55.505 63.09C52.457 59.878 48.763 56.189 44.428 52.013C42.42 49.929 40.373 48.199 38.288 46.836C36.203 45.474 33.833 44.428 31.184 43.706C28.618 42.983 25.405 42.622 21.552 42.622H15.893V58.122H0Z",
  },
  U: {
    width: 76.576,
    height: 72,
    d: "M19.626 72C12.326 72 7.224 70.036 4.335 66.1C1.445 62.165 0 56.95 0 50.448V0H15.893V50.93C15.893 54.7 16.818 57.229 18.663 58.515C20.513 59.802 22.801 60.442 25.525 60.442H51.051C53.623 60.442 55.867 59.802 57.793 58.515C59.719 57.153 60.683 54.624 60.683 50.93V0H76.576V50.448C76.576 54.783 75.974 58.553 74.77 61.766C73.566 64.979 71.563 67.507 68.75 69.351C65.942 71.119 62.051 72 57.071 72H19.626Z",
  },
  I: {
    width: 15.893,
    height: 72,
    d: "M15.893 0H0V72H15.893V0Z",
  },
};

const CANVAS = 96;
const PAD = 14;
const CONTENT = CANVAS - PAD * 2;
const MAX_W = Math.max(...FAVICON_LETTERS.map((letter) => LETTERS[letter].width));
const MAX_H = Math.max(...FAVICON_LETTERS.map((letter) => LETTERS[letter].height));
const SCALE = Math.min(CONTENT / MAX_W, CONTENT / MAX_H);

/** Soft blur morph duration (ms). The favicon cycle samples this window. */
export const FAVICON_FADE_MS = 560;

const MAX_BLUR = 7;
const MIN_SCALE = 0.92;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Bell curve: 0 at the ends, 1 at the midpoint. */
function peak(t: number): number {
  return Math.sin(Math.PI * t);
}

function letterTransform(letter: FaviconLetter, scaleMul = 1): string {
  const { width, height } = LETTERS[letter];
  const s = SCALE * scaleMul;
  const w = width * s;
  const h = height * s;
  const x = (CANVAS - w) / 2;
  const y = (CANVAS - h) / 2;
  return `translate(${x} ${y}) scale(${s})`;
}

function letterGroup(
  letter: FaviconLetter,
  opacity: number,
  scaleMul = 1,
  filter?: string,
): string {
  const { d } = LETTERS[letter];
  const filterAttr = filter ? ` filter="${filter}"` : "";
  return `<g opacity="${opacity.toFixed(3)}"${filterAttr} transform="${letterTransform(letter, scaleMul)}"><path d="${d}" fill="#FFFFFF"/></g>`;
}

function markShell(inner: string, blur = 0): string {
  const filter =
    blur > 0.05
      ? `<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur.toFixed(2)}"/></filter>`
      : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS} ${CANVAS}" fill="none"><defs><clipPath id="c"><rect width="${CANVAS}" height="${CANVAS}" rx="20"/></clipPath>${filter}</defs><rect width="${CANVAS}" height="${CANVAS}" rx="20" fill="#0D0D0D"/><g clip-path="url(#c)">${inner}</g></svg>`;
}

/**
 * SVG markup for one wordmark letter on the favicon tile.
 *
 * @param letter - Which letter to draw
 * @param opacity - Opacity of that letter, from 0 to 1
 */
export function faviconMarkSvg(letter: FaviconLetter, opacity = 1): string {
  return markShell(letterGroup(letter, opacity));
}

/**
 * One frame of the soft morph between two letters.
 *
 * `t` runs from 0 (the outgoing letter) to 1 (the incoming one): a crossfade, a blur that peaks
 * in the middle, and a slight scale pulse. The blur stays inside the tile, so the letter never
 * washes out.
 *
 * @param from - The letter being left
 * @param to - The letter being entered
 * @param t - Progress from 0 to 1
 */
export function faviconMarkCrossfadeSvg(from: FaviconLetter, to: FaviconLetter, t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  const e = easeInOutCubic(clamped);
  const p = peak(clamped);
  const blur = MAX_BLUR * p;
  const scaleMul = 1 - (1 - MIN_SCALE) * p;
  const filter = blur > 0.05 ? "url(#b)" : undefined;

  return markShell(
    `${letterGroup(from, 1 - e, scaleMul, filter)}${letterGroup(to, e, scaleMul, filter)}`,
    blur,
  );
}
