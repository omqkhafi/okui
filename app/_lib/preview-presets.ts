// SPDX-License-Identifier: Apache-2.0
import { useSyncExternalStore } from "react";

import { PREVIEW_ACCENTS, PREVIEW_BASES } from "./preview-colors";
import { FIELD_VARIANTS, RADII, sanitizeSettings, type PreviewSettings } from "./preview-settings";

/** What a preset keeps: how the examples look. The direction follows the page, so it is not kept. */
export type PresetSettings = Pick<
  PreviewSettings,
  "shape" | "radius" | "theme" | "base" | "accent" | "variant" | "ring"
>;
export type Preset = { id: string; name: string; settings: PresetSettings };

export const MAX_PRESETS = 6;
export const MAX_NAME = 24;

export function presetOf(settings: PreviewSettings): PresetSettings {
  const { shape, radius, theme, base, accent, variant, ring } = settings;
  return { shape, radius, theme, base, accent, variant, ring };
}

/** A random look: shape, radius, base, accent, field variant and ring. The color mode stays as the reader set it. */
export function shuffled(random: () => number = Math.random): Omit<PresetSettings, "theme"> {
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const shapes = ["sharp", "rounded", "pill"] as const;
  const shape = pick(shapes);
  return {
    shape,
    radius: pick(RADII),
    base: pick(PREVIEW_BASES),
    // About one in five keeps the base's own accent, so a plain theme can come up too.
    accent: random() < 0.2 ? null : pick(PREVIEW_ACCENTS),
    variant: pick(FIELD_VARIANTS),
    ring: random() < 0.5,
  };
}

export function parsePresets(raw: string | null): Preset[] {
  try {
    const list = JSON.parse(raw ?? "[]") as unknown;
    if (!Array.isArray(list)) return [];
    const presets: Preset[] = [];
    for (const entry of list) {
      if (!entry || typeof entry !== "object") continue;
      const { id, name, settings } = entry as Partial<Preset>;
      if (typeof id !== "string" || typeof name !== "string" || !name.trim()) continue;
      const clean = sanitizeSettings(settings ?? {});
      presets.push({ id, name: name.trim().slice(0, MAX_NAME), settings: presetOf(clean) });
    }
    return presets.slice(0, MAX_PRESETS);
  } catch {
    return [];
  }
}

/** The list with one preset added, or replaced when its name is already taken. */
export function withPreset(list: Preset[], name: string, settings: PresetSettings, id: string) {
  const clean = name.trim().slice(0, MAX_NAME);
  if (!clean) return list;
  const taken = list.findIndex((preset) => preset.name.toLowerCase() === clean.toLowerCase());
  if (taken >= 0) return list.map((preset, i) => (i === taken ? { ...preset, settings } : preset));
  // A full list drops its oldest preset.
  return [...list, { id, name: clean, settings }].slice(-MAX_PRESETS);
}

const KEY = "ok-preview-presets";
const listeners = new Set<() => void>();
let state: Preset[] | undefined;
const EMPTY: Preset[] = [];

function load(): Preset[] {
  try {
    return parsePresets(localStorage.getItem(KEY));
  } catch {
    return EMPTY;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    state = parsePresets(event.newValue);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(next: Preset[]) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked; the presets last until the next load.
  }
  for (const listener of listeners) listener();
}

export function usePresets(): Preset[] {
  return useSyncExternalStore(
    subscribe,
    () => (state ??= load()),
    () => EMPTY,
  );
}

export function savePreset(name: string, settings: PresetSettings) {
  write(withPreset((state ??= load()), name, settings, crypto.randomUUID()));
}

export function deletePreset(id: string) {
  write((state ??= load()).filter((preset) => preset.id !== id));
}
