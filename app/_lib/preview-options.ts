// SPDX-License-Identifier: Apache-2.0
// The fixed facts of the Preview settings, with no React in them, so the server can read them too
// (the script that applies the stored look before first paint is built from them, preview-init.ts).

/** The localStorage key of the settings. */
export const PREVIEW_KEY = "ok-preview-settings";

export const FIELD_VARIANTS = ["outline", "soft", "bare"] as const;
export const SHAPES = ["sharp", "rounded", "pill"] as const;

// The radius levels, named, with the value each gives `--ok-radius` in rem: the base every other
// radius derives from. The component radii scale from it by size, so no level is a pixel count.
export const RADIUS_REM = { small: 0.375, medium: 0.5, large: 0.75, xlarge: 1 } as const;

export const TINT_MAX = { hue: 360, chroma: 0.04 } as const;
export const HEX_COLOR = /^#[\da-f]{6}$/;

/** The names the default look is made of. */
export const DEFAULT_LOOK_NAMES = {
  shape: "rounded",
  radius: "medium",
  variant: "outline",
  base: "neutral",
} as const;

/** Whether a look has depth: the reader's choice, else the variant's own (only `soft` has it). */
export const depthOf = (variant: string, depth: boolean | null) => depth ?? variant === "soft";

/** `data-look-depth` for the site's own surfaces: set where they are raised. Bare has no box. */
export const depthAttr = (variant: string, depth: boolean | null) =>
  depthOf(variant, depth) && variant !== "bare" ? "" : undefined;
