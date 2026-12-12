// SPDX-License-Identifier: Apache-2.0
// The small pictures of the Customize panel: a corner for each radius, an outline for each shape and
// a field for each variant. They are drawn in CSS, from the color of the text they sit in.
import type { CSSProperties } from "react";

export const shapeGlyph = (shape: string) => (
  <i className="glyph-shape" data-shape={shape} aria-hidden="true" />
);
export const fieldGlyph = (variant: string) => (
  <i className="glyph-field" data-variant={variant} aria-hidden="true" />
);
export const cornerGlyph = (rem: number) => (
  <i
    className="glyph-corner"
    aria-hidden="true"
    style={{ "--r": `${rem * 1.75}rem` } as CSSProperties}
  />
);
