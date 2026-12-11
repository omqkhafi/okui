// SPDX-License-Identifier: Apache-2.0
import { useSyncExternalStore } from "react";

import {
  PREVIEW_ACCENTS,
  PREVIEW_BASES,
  type PreviewAccent,
  type PreviewBase,
} from "./preview-colors";
import type { Theme } from "./theme";

export type FieldVariant = "outline" | "soft" | "bare";
export const FIELD_VARIANTS: readonly FieldVariant[] = ["outline", "soft", "bare"];

export type Dir = "ltr" | "rtl";
export type Shape = "sharp" | "rounded" | "pill";
// The radius levels, named, with the value each gives `--ok-radius` in rem: the base every other
// radius derives from. The component radii scale from it by size, so no level is a pixel count.
export const RADIUS_REM = { small: 0.375, medium: 0.5, large: 0.75, xlarge: 1 } as const;
export type Radius = keyof typeof RADIUS_REM;
export type { PreviewAccent, PreviewBase };
export const RADII = Object.keys(RADIUS_REM) as Radius[];

export type CustomTint = { hue: number; chroma: number };
export const TINT_MAX = { hue: 360, chroma: 0.04 } as const;
export const HEX_COLOR = /^#[\da-f]{6}$/;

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
};

export const DEFAULT_RADIUS: Radius = "medium";
export const DEFAULT_SETTINGS: PreviewSettings = {
  dir: null,
  dirLocale: null,
  theme: null,
  shape: "rounded",
  radius: DEFAULT_RADIUS,
  base: "neutral",
  accent: null,
  tint: null,
  color: null,
  variant: "outline",
  ring: false,
};

const KEY = "ok-preview-settings";
const listeners = new Set<() => void>();
let state: PreviewSettings | undefined;

/** Any stored or imported object as settings: each field kept if valid, else its default. */
export function sanitizeSettings(value: Partial<PreviewSettings>): PreviewSettings {
  return {
    dir: value.dir === "ltr" || value.dir === "rtl" ? value.dir : null,
    dirLocale: typeof value.dirLocale === "string" ? value.dirLocale : null,
    theme: value.theme === "light" || value.theme === "dark" ? value.theme : null,
    shape:
      value.shape === "sharp" || value.shape === "pill" || value.shape === "rounded"
        ? value.shape
        : DEFAULT_SETTINGS.shape,
    radius: RADII.includes(value.radius as Radius) ? (value.radius as Radius) : DEFAULT_RADIUS,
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

/** The server snapshot is the defaults; the stored choice arrives on hydration. */
export function usePreviewSettings(): PreviewSettings {
  return useSyncExternalStore(
    subscribe,
    () => (state ??= load()),
    () => DEFAULT_SETTINGS,
  );
}

export function setPreviewSettings(patch: Partial<PreviewSettings>) {
  state = { ...(state ??= load()), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked; the choice still applies until the next load.
  }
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
