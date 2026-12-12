// SPDX-License-Identifier: Apache-2.0
"use client";

import type { CSSProperties, ReactNode } from "react";

import { FieldLookProvider } from "@/hooks/okui/use-field-look";

import {
  DEFAULT_RADIUS,
  RADIUS_REM,
  depthAttr,
  hasCustomColors,
  usePreviewSettings,
} from "../../_lib/preview-settings";

// The home page wears the theme the reader chose: header, page and footer sit inside this box, so
// the colors, the shape, the radius and the field look of the preview settings apply to all of it
// and not only to an example.
export function HomeLook({ children }: { children: ReactNode }) {
  const settings = usePreviewSettings();
  return (
    <div
      className="site-look"
      data-pv="shape colors variant radius"
      suppressHydrationWarning
      data-ok-shape={settings.shape}
      data-ok-colors={hasCustomColors(settings) ? "" : undefined}
      data-look-variant={settings.variant}
      data-look-depth={depthAttr(settings.variant, settings.depth)}
      style={
        settings.radius === DEFAULT_RADIUS
          ? undefined
          : ({ "--ok-radius": `${RADIUS_REM[settings.radius]}rem` } as CSSProperties)
      }
    >
      <FieldLookProvider
        variant={settings.variant}
        focusRing={settings.ring}
        depth={settings.depth ?? undefined}
      >
        {children}
      </FieldLookProvider>
    </div>
  );
}
