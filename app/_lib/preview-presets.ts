// SPDX-License-Identifier: Apache-2.0
import { useSyncExternalStore } from "react";

import { PREVIEW_ACCENTS, PREVIEW_BASES } from "./preview-colors";
import type { PresetLook } from "./preset-code";
import { FIELD_VARIANTS, RADII, sanitizeSettings, type PreviewSettings } from "./preview-settings";

/** What a preset keeps: how the examples look. The color mode and the direction are not part of it. */
export type PresetSettings = Pick<
  PreviewSettings,
  "shape" | "radius" | "base" | "accent" | "tint" | "color" | "variant" | "ring" | "depth"
>;
export type Preset = { id: string; name: string; settings: PresetSettings };

export const MAX_PRESETS = 6;
export const MAX_NAME = 24;

/** The sheet's settings for a decoded preset code: the look, and nothing of the view. */
export function settingsOfChoice(choice: PresetLook): PresetSettings {
  const {
    theme: _mode,
    dir: _dir,
    ...look
  } = choice as PresetLook & { theme?: unknown; dir?: unknown };
  return presetOf(sanitizeSettings({ ...look } as Partial<PreviewSettings>));
}

export function presetOf(settings: PreviewSettings): PresetSettings {
  const { shape, radius, base, accent, tint, color, variant, ring, depth } = settings;
  return { shape, radius, base, accent, tint, color, variant, ring, depth };
}

/** A random look: shape, radius, base, accent, field variant and ring. The color mode and the direction stay as the reader set them. */
export function shuffled(random: () => number = Math.random): PresetSettings {
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const shapes = ["sharp", "rounded", "pill"] as const;
  const shape = pick(shapes);
  return {
    shape,
    radius: pick(RADII),
    base: pick(PREVIEW_BASES),
    // About one in five keeps the base's own accent, so a plain theme can come up too.
    accent: random() < 0.2 ? null : pick(PREVIEW_ACCENTS),
    // A random look is made of the lists, so a color of the reader's own gives way to it.
    tint: null,
    color: null,
    variant: pick(FIELD_VARIANTS),
    ring: random() < 0.5,
    // Depth stays with the variant: a random look keeps the rule that only soft is raised.
    depth: null,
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
