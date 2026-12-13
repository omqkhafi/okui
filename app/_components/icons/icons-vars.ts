// SPDX-License-Identifier: Apache-2.0
// The stroke, size and colors of the page as custom properties of its own, which globals.css hands
// to the drawings alone, not to the icons of the page's controls. Dragging a control restyles every
// icon on screen without drawing one again.
import type { CSSProperties } from "react";

import { hasSecondTone, type Drawn } from "../../_lib/icons-view";

export function iconVars(view: Drawn & { size?: number }): CSSProperties {
  return {
    "--icons-stroke": view.stroke,
    "--icons-size": view.size ? `${view.size}px` : undefined,
    "--icons-color": view.color || undefined,
    ...(view.secondary && hasSecondTone(view.variant)
      ? { "--icons-secondary": view.secondary, "--icons-secondary-opacity": 1 }
      : null),
  } as CSSProperties;
}
