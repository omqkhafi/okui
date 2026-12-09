// SPDX-License-Identifier: Apache-2.0
import { useSyncExternalStore } from "react";

import type { Theme } from "./theme";

export type Dir = "ltr" | "rtl";
export type Shape = "sharp" | "rounded" | "pill";
// The radius levels, named, with the value each gives `--ok-radius` in rem: the base every other
// radius derives from. The component radii scale from it by size, so no level is a pixel count.
export const RADIUS_REM = { small: 0.375, medium: 0.5, large: 0.75, xlarge: 1 } as const;
export type Radius = keyof typeof RADIUS_REM;
export const RADII = Object.keys(RADIUS_REM) as Radius[];

/** How every live example on the site looks. `null` means "follow the page". */
export type PreviewSettings = {
  dir: Dir | null;
  /** The language of the page the direction was chosen on. A direction chosen there is dropped
   * when the reader switches language, so each language starts with its own direction. */
  dirLocale: string | null;
  theme: Theme | null;
  shape: Shape;
  radius: Radius;
};

export const DEFAULT_RADIUS: Radius = "medium";
export const DEFAULT_SETTINGS: PreviewSettings = {
  dir: null,
  dirLocale: null,
  theme: null,
  shape: "rounded",
  radius: DEFAULT_RADIUS,
};

const KEY = "ok-preview-settings";
const listeners = new Set<() => void>();
let state: PreviewSettings | undefined;

function parse(raw: string | null): PreviewSettings {
  try {
    const value = JSON.parse(raw ?? "{}") as Partial<PreviewSettings>;
    return {
      dir: value.dir === "ltr" || value.dir === "rtl" ? value.dir : null,
      dirLocale: typeof value.dirLocale === "string" ? value.dirLocale : null,
      theme: value.theme === "light" || value.theme === "dark" ? value.theme : null,
      shape:
        value.shape === "sharp" || value.shape === "pill" || value.shape === "rounded"
          ? value.shape
          : DEFAULT_SETTINGS.shape,
      radius: RADII.includes(value.radius as Radius) ? (value.radius as Radius) : DEFAULT_RADIUS,
    };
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

export function resetPreviewSettings() {
  setPreviewSettings(DEFAULT_SETTINGS);
}

export function isDefaultSettings(settings: PreviewSettings): boolean {
  return (
    settings.dir === null &&
    settings.theme === null &&
    settings.shape === DEFAULT_SETTINGS.shape &&
    settings.radius === DEFAULT_RADIUS
  );
}
