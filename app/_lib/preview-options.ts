// SPDX-License-Identifier: Apache-2.0
// The fixed facts of the Preview settings, with no React in them, so the server can read them too
// (the script that applies the stored look before first paint is built from them, preview-init.ts).
// Relative, not `@/lib/okui/...`: proxy.ts reaches this file, and the install harness builds that
// proxy.ts inside a host project, where `@` points at the host and not at the registry.
import { DEFAULT_LOOK } from "../../registry/okui/lib/look";
import { hasOwnDepth } from "../../registry/okui/lib/look-maps";

/** The localStorage key of the settings. */
export const PREVIEW_KEY = "ok-preview-settings";

export const FIELD_VARIANTS = ["soft", "bare"] as const;
export const SHAPES = ["sharp", "rounded"] as const;

// The radius levels, named, with the value each gives `--ok-radius` in rem: the base every other
// radius derives from. The component radii scale from it by size, so no level is a pixel count.
// `max` rounds a control fully; surfaces stop growing before it does (foundation.css).
export const RADIUS_REM = { small: 0.375, medium: 0.5, large: 0.75, xlarge: 1, max: 1.5 } as const;

export const TINT_MAX = { hue: 360, chroma: 0.04 } as const;
export const HEX_COLOR = /^#[\da-f]{6}$/;

/**
 * The names the default look is made of. The field variant is the shipped one (lib/okui/look.ts),
 * not a second copy of it; shape, radius and base are the site's own.
 */
export const DEFAULT_LOOK_NAMES = {
  shape: "rounded",
  radius: "medium",
  variant: DEFAULT_LOOK.variant as "soft" | "bare",
  base: "neutral",
} as const;

/** Whether a look has depth: the reader's choice, else the variant's own (only `soft` has it). */
export const depthOf = (variant: string, depth: boolean | null) => depth ?? hasOwnDepth(variant);

/** `data-look-depth` for the site's own surfaces: set where they are raised. Bare has no box. */
export const depthAttr = (variant: string, depth: boolean | null) =>
  depthOf(variant, depth) && variant !== "bare" ? "" : undefined;
