// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "bun:test";

import { toHex } from "../../app/_lib/color";
import { DEFAULT_PRESET } from "../../app/_lib/preset-code";
import { ACCENT_NAMES, BASE_NAMES, paletteScale } from "../../app/_lib/palettes";
import {
  ACCENT_HEX,
  BASE_HEX,
  PREVIEW_ACCENTS,
  PREVIEW_BASES,
} from "../../app/_lib/preview-colors";
import {
  MAX_NAME,
  MAX_PRESETS,
  parsePresets,
  presetOf,
  settingsOfChoice,
  shuffled,
  withPreset,
  type Preset,
} from "../../app/_lib/preview-presets";
import {
  DEFAULT_SETTINGS,
  FIELD_VARIANTS,
  RADII,
  hasCustomColors,
  isDefaultSettings,
  sanitizeSettings,
} from "../../app/_lib/preview-settings";

test("the preview settings offer every base and every accent of the generator", () => {
  expect([...PREVIEW_BASES]).toEqual([...BASE_NAMES]);
  expect([...PREVIEW_ACCENTS]).toEqual([...ACCENT_NAMES]);
});

test("the dot of each name is the 500 step of its palette", () => {
  for (const [name, hex] of Object.entries({ ...BASE_HEX, ...ACCENT_HEX })) {
    expect<string>(hex).toBe(toHex(paletteScale(name as never)[500]));
  }
});

test("the examples wear the site's own theme until a base or an accent is chosen", () => {
  expect(hasCustomColors(DEFAULT_SETTINGS)).toBe(false);
  expect(hasCustomColors({ base: "zinc", accent: null })).toBe(true);
  expect(hasCustomColors({ base: "neutral", accent: "blue" })).toBe(true);
});

test("stored settings keep what is valid and take the default for the rest", () => {
  const clean = sanitizeSettings({ shape: "sharp", base: "nope" as never, accent: "teal" });
  expect(clean.shape).toBe("sharp");
  expect(clean.base).toBe("neutral");
  expect(clean.accent).toBe("teal");
  expect(clean.radius).toBe("medium");
});

test("a stored pill shape becomes the rounded shape at the largest radius", () => {
  const clean = sanitizeSettings({ shape: "pill" as never, radius: "small" });
  expect([clean.shape, clean.radius]).toEqual(["rounded", "max"]);
});

test("shuffle always gives a look that is valid, and reaches every base and accent", () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bases = new Set<string>();
  const accents = new Set<string | null>();
  for (let i = 0; i < 500; i++) {
    const look = shuffled(random);
    expect(["sharp", "rounded"]).toContain(look.shape);
    expect(RADII).toContain(look.radius);
    expect(PREVIEW_BASES).toContain(look.base);
    expect(FIELD_VARIANTS).toContain(look.variant);
    bases.add(look.base);
    accents.add(look.accent);
  }
  expect(bases.size).toBe(PREVIEW_BASES.length);
  expect(accents.has(null)).toBe(true);
  expect(accents.size).toBe(PREVIEW_ACCENTS.length + 1);
});

test("a preset keeps the look, and neither the color mode nor the direction", () => {
  const kept = presetOf({
    ...DEFAULT_SETTINGS,
    dir: "rtl",
    dirLocale: "ar",
    theme: "dark",
    shape: "sharp",
  });
  expect(Object.keys(kept).sort()).toEqual([
    "accent",
    "base",
    "color",
    "depth",
    "radius",
    "ring",
    "shape",
    "tint",
    "variant",
  ]);
  expect(kept.shape).toBe("sharp");
});

test("the color mode and the direction do not count against the default look", () => {
  expect(
    isDefaultSettings({ ...DEFAULT_SETTINGS, theme: "dark", dir: "rtl", dirLocale: "ar" }),
  ).toBe(true);
  expect(isDefaultSettings({ ...DEFAULT_SETTINGS, shape: "sharp" })).toBe(false);
});

test("a decoded code gives the look and ignores a color mode or direction it carries", () => {
  const look = settingsOfChoice({ ...DEFAULT_PRESET, theme: "dark", dir: "rtl" } as never);
  expect("theme" in look || "dir" in look).toBe(false);
});

test("saving a preset adds it, a name taken is replaced, and a full list drops the oldest", () => {
  const look = presetOf(DEFAULT_SETTINGS);
  let list: Preset[] = [];
  list = withPreset(list, "  Calm  ", look, "a");
  expect(list.map((preset) => preset.name)).toEqual(["Calm"]);
  list = withPreset(list, "calm", { ...look, shape: "sharp" }, "b");
  expect(list).toHaveLength(1);
  expect(list[0]!.settings.shape).toBe("sharp");
  expect(withPreset(list, "   ", look, "c")).toEqual(list);
  for (let i = 0; i < MAX_PRESETS + 2; i++) list = withPreset(list, `P${i}`, look, `id${i}`);
  expect(list).toHaveLength(MAX_PRESETS);
  expect(list.at(-1)!.name).toBe(`P${MAX_PRESETS + 1}`);
  expect(withPreset([], "x".repeat(60), look, "z")[0]!.name).toHaveLength(MAX_NAME);
});

test("presets read back from storage, and bad data is dropped", () => {
  const good = JSON.stringify([
    { id: "1", name: "Mine", settings: { shape: "sharp", base: "zinc", accent: "blue" } },
    { id: 2, name: "No id type" },
    { id: "3", name: "   " },
    "junk",
  ]);
  const read = parsePresets(good);
  expect(read).toHaveLength(1);
  expect(read[0]!.settings).toMatchObject({ shape: "sharp", base: "zinc", accent: "blue" });
  expect(parsePresets("{not json")).toEqual([]);
  expect(parsePresets(null)).toEqual([]);
});

test("fields default to soft with no ring, and bad stored values fall back", () => {
  expect(DEFAULT_SETTINGS.variant).toBe("soft");
  expect(DEFAULT_SETTINGS.ring).toBe(false);
  const clean = sanitizeSettings({ variant: "huge" as never, ring: "yes" as never });
  expect(clean.variant).toBe("soft");
  expect(clean.ring).toBe(false);
  expect(sanitizeSettings({ variant: "bare", ring: true })).toMatchObject({
    variant: "bare",
    ring: true,
  });
});
