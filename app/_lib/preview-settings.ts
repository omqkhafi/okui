// SPDX-License-Identifier: Apache-2.0
import { useContext, useSyncExternalStore } from "react";

import { DEFAULT_LOOK } from "../../registry/okui/lib/look";

import { lookCookie, parseLookCode } from "./look-cookie";
import { ServerLookContext } from "./server-look-context";

import {
  PREVIEW_ACCENTS,
  PREVIEW_BASES,
  type PreviewAccent,
  type PreviewBase,
} from "./preview-colors";
import {
  DEFAULT_LOOK_NAMES,
  depthAttr,
  depthOf,
  FIELD_VARIANTS,
  HEX_COLOR,
  PREVIEW_KEY,
  RADIUS_REM,
  TINT_MAX,
} from "./preview-options";
import type { Theme } from "./theme";

export { depthAttr, depthOf, FIELD_VARIANTS, HEX_COLOR, PREVIEW_KEY, RADIUS_REM, TINT_MAX };

export type FieldVariant = "soft" | "bare";

export type Dir = "ltr" | "rtl";
export type Shape = "sharp" | "rounded";
// The radius levels, named, with the value each gives `--ok-radius` in rem: the base every other
// radius derives from. The component radii scale from it by size, so no level is a pixel count.
export type Radius = keyof typeof RADIUS_REM;
export type { PreviewAccent, PreviewBase };
export const RADII = Object.keys(RADIUS_REM) as Radius[];

export type CustomTint = { hue: number; chroma: number };

/** How every live example on the site looks. `null` means "follow the page". */
export type PreviewSettings = {
  dir: Dir | null;
  /** The language of the page the direction was chosen on. A direction chosen there is dropped
   * when the reader switches language, so each language starts with its own direction. */
  dirLocale: string | null;
  theme: Theme | null;
  shape: Shape;
  radius: Radius;
  /** The grays of the live examples: a Tailwind base. `neutral` is the site's own theme. */
  base: PreviewBase;
  /** The accent of the live examples, or `null` to take the base's own. */
  accent: PreviewAccent | null;
  /** A tint of the reader's own for the grays (hue 0 to 360, chroma 0 to 0.04). It replaces `base`. */
  tint: CustomTint | null;
  /** An accent of the reader's own, as `#rrggbb`. It replaces `accent`. */
  color: string | null;
  /** The variant fields take unless they set their own. */
  variant: FieldVariant;
  /** Whether fields draw the soft focus halo unless they set their own. */
  ring: boolean;
  /** Whether surfaces have depth, or `null` for the variant's own: only soft has it. */
  depth: boolean | null;
};

export const DEFAULT_RADIUS: Radius = DEFAULT_LOOK_NAMES.radius;
export const DEFAULT_SETTINGS: PreviewSettings = {
  dir: null,
  dirLocale: null,
  theme: null,
  shape: DEFAULT_LOOK_NAMES.shape,
  radius: DEFAULT_RADIUS,
  base: DEFAULT_LOOK_NAMES.base,
  accent: null,
  tint: null,
  color: null,
  variant: DEFAULT_LOOK_NAMES.variant,
  ring: DEFAULT_LOOK.focusRing,
  depth: null,
};

const KEY = PREVIEW_KEY;
const listeners = new Set<() => void>();
let state: PreviewSettings | undefined;

/** Any stored or imported object as settings: each field kept if valid, else its default. */
export function sanitizeSettings(value: Partial<PreviewSettings>): PreviewSettings {
  // There was a `pill` shape. What it asked for is now the rounded shape at the largest radius.
  const pill = (value.shape as string | undefined) === "pill";
  return {
    dir: value.dir === "ltr" || value.dir === "rtl" ? value.dir : null,
    dirLocale: typeof value.dirLocale === "string" ? value.dirLocale : null,
    theme: value.theme === "light" || value.theme === "dark" ? value.theme : null,
    shape:
      value.shape === "sharp" || value.shape === "rounded" ? value.shape : DEFAULT_SETTINGS.shape,
    radius: pill
      ? "max"
      : RADII.includes(value.radius as Radius)
        ? (value.radius as Radius)
        : DEFAULT_RADIUS,
    base: PREVIEW_BASES.includes(value.base as PreviewBase)
      ? (value.base as PreviewBase)
      : DEFAULT_SETTINGS.base,
    accent: PREVIEW_ACCENTS.includes(value.accent as PreviewAccent)
      ? (value.accent as PreviewAccent)
      : null,
    tint: sanitizeTint(value.tint),
    color:
      typeof value.color === "string" && HEX_COLOR.test(value.color.toLowerCase())
        ? value.color.toLowerCase()
        : null,
    variant: FIELD_VARIANTS.includes(value.variant as FieldVariant)
      ? (value.variant as FieldVariant)
      : DEFAULT_SETTINGS.variant,
    ring: value.ring === true,
    depth: typeof value.depth === "boolean" ? value.depth : null,
  };
}

function sanitizeTint(value: unknown): CustomTint | null {
  if (!value || typeof value !== "object") return null;
  const { hue, chroma } = value as Partial<CustomTint>;
  if (typeof hue !== "number" || typeof chroma !== "number") return null;
  if (!Number.isFinite(hue) || !Number.isFinite(chroma)) return null;
  return {
    hue: Math.min(Math.max(Math.round(hue), 0), TINT_MAX.hue),
    chroma: Math.min(Math.max(Number(chroma.toFixed(3)), 0), TINT_MAX.chroma),
  };
}

function parse(raw: string | null): PreviewSettings {
  try {
    return sanitizeSettings(JSON.parse(raw ?? "{}") as Partial<PreviewSettings>);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function load(): PreviewSettings {
  try {
    return parse(localStorage.getItem(KEY));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed the settings.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    state = parse(event.newValue);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const served = new Map<string, PreviewSettings>();

// The defaults, with the variant, focus ring and depth the server drew this page with (`ServerLook`).
function servedSettings(code: string | null): PreviewSettings {
  const look = parseLookCode(code);
  if (!look) return DEFAULT_SETTINGS;
  let settings = served.get(look);
  if (!settings) {
    const [variant, ring, depth] = look.split(".");
    settings = {
      ...DEFAULT_SETTINGS,
      variant: variant as FieldVariant,
      ring: ring === "1",
      depth: depth === undefined ? null : depth === "1",
    };
    served.set(look, settings);
  }
  return settings;
}

/**
 * The server snapshot is the defaults, or the look the server drew the page in when it knows the
 * reader's (a cookie, see look-cookie.ts); the stored choice arrives on hydration otherwise.
 */
export function usePreviewSettings(): PreviewSettings {
  const look = useContext(ServerLookContext);
  return useSyncExternalStore(
    subscribe,
    () => (state ??= load()),
    () => servedSettings(look),
  );
}

export function setPreviewSettings(patch: Partial<PreviewSettings>) {
  state = { ...(state ??= load()), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked; the choice still applies until the next load.
  }
  // The server draws the variant, the focus ring and the depth, so it has to hear of them (look-cookie.ts).
  document.cookie = lookCookie(state.variant, state.ring, state.depth);
  emit();
}

/** Back to the default look. The color mode and the direction are the reader's view and stay. */
export function resetPreviewSettings() {
  const { theme: _mode, dir: _dir, dirLocale: _dirLocale, ...look } = DEFAULT_SETTINGS;
  setPreviewSettings(look);
}

export function isDefaultSettings(settings: PreviewSettings): boolean {
  return (
    settings.shape === DEFAULT_SETTINGS.shape &&
    settings.radius === DEFAULT_RADIUS &&
    settings.variant === DEFAULT_SETTINGS.variant &&
    settings.ring === DEFAULT_SETTINGS.ring &&
    depthOf(settings.variant, settings.depth) === depthOf(settings.variant, null) &&
    !hasCustomColors(settings)
  );
}

/** Whether the live examples wear a theme other than the site's own. */
export function hasCustomColors(
  settings: Pick<PreviewSettings, "base" | "accent"> &
    Partial<Pick<PreviewSettings, "tint" | "color">>,
): boolean {
  return (
    settings.base !== DEFAULT_SETTINGS.base ||
    settings.accent !== null ||
    Boolean(settings.tint) ||
    Boolean(settings.color)
  );
}
