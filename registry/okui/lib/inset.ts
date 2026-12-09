// SPDX-License-Identifier: Apache-2.0

import type { CSSProperties } from "react";

export type FieldSize = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";

// A button sits inside the edge of a field with the same space on every side, and its corners are
// the corners of the field less that space, so the two curves share a center. Per size: the height
// and radius tokens of the field, how far from its edge the start slot and the end slot are, and
// the space the button keeps (the edge of the field is one more pixel).
const FIT: Record<
  FieldSize,
  { height: string; radius: string; start: number; end: number; gap: number }
> = {
  xs: { height: "--ok-control-xs", radius: "--ok-radius-control-xs", start: 8, end: 2, gap: 2 },
  sm: { height: "--ok-control-sm", radius: "--ok-radius-control-sm", start: 10, end: 4, gap: 3 },
  default: { height: "--ok-control-md", radius: "--ok-radius-control", start: 10, end: 4, gap: 3 },
  lg: { height: "--ok-control-lg", radius: "--ok-radius-control-lg", start: 10, end: 6, gap: 3 },
  xl: { height: "--ok-control-xl", radius: "--ok-radius-control-xl", start: 12, end: 6, gap: 3 },
  "2xl": {
    height: "--ok-control-2xl",
    radius: "--ok-radius-control-2xl",
    start: 14,
    end: 8,
    gap: 3,
  },
};

// The suffix keeps this much clear of a clear button, which a button of ours does not need.
const SUFFIX_CLEAR = 6;

const fitOf = (size?: FieldSize) => {
  const fit = FIT[size ?? "default"];
  return { fit, inset: 1 + fit.gap };
};

const roundness = (size: FieldSize | undefined): CSSProperties => {
  const { fit, inset } = fitOf(size);
  return { borderRadius: `max(2px, calc(var(${fit.radius}) - ${inset}px))` };
};

/** The style of a button as tall as the field allows, in the start edge. It has no width, so its
 * content sets it. */
export function startButtonStyle(size?: FieldSize): CSSProperties {
  const { fit, inset } = fitOf(size);
  return {
    height: `calc(var(${fit.height}) - ${2 * inset}px)`,
    marginInlineStart: `${inset - fit.start}px`,
    ...roundness(size),
  };
}

/** The style of a square button as tall as the field allows. */
export function squareButtonStyle(size?: FieldSize): CSSProperties {
  const { fit, inset } = fitOf(size);
  const side = `calc(var(${fit.height}) - ${2 * inset}px)`;
  return { width: side, height: side, ...roundness(size) };
}

/** The margin, at the end of the buttons of the end edge, that puts them the same space from the
 * edge as the ones at the start are. */
export function endButtonsMargin(size?: FieldSize): CSSProperties {
  const { fit, inset } = fitOf(size);
  return { marginInlineEnd: `${inset - fit.end - SUFFIX_CLEAR}px` };
}

/** The margin at the start of the buttons of the start edge. */
export function startButtonsMargin(size?: FieldSize): CSSProperties {
  const { fit, inset } = fitOf(size);
  return { marginInlineStart: `${inset - fit.start}px` };
}
