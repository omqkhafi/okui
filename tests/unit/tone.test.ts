// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { TONE, type Tone } from "../../registry/okui/lib/tone";

// The status tone recipe (`lib/tone.ts`) is the one place Badge, Alert, Announcement Bar, Marker and
// Meter get the fill and the ink of a status, so the five agree. Rule 4 of docs/design-system.md:
// semantic roles and fill steps only, no `color-mix()` and no opacity on a color.
//
// PROVES: every tone has every part, a soft surface is a fill step with the tone as ink, a solid one
// is the role with its own foreground, and nothing in the recipe mixes or fades a color. CANNOT PROVE:
// that a part reads well (tests/e2e/a11y.e2e.ts measures the contrast of the pages that draw them).

const TONES = Object.keys(TONE) as Tone[];
/** The color role a tone is drawn from. `destructive` is the danger role. */
const ROLE: Record<Tone, string> = {
  neutral: "foreground",
  info: "info",
  success: "success",
  warning: "warning",
  destructive: "danger",
};
const classes = (value: string) => value.split(/\s+/);
// The recipe as plain strings, so a test can say what a part must equal.
const parts = (tone: Tone): Record<string, string> => TONE[tone];

describe("the recipe", () => {
  test("has the five tones, each with every part", () => {
    expect(TONES).toEqual(["neutral", "info", "success", "warning", "destructive"]);
    for (const tone of TONES) {
      expect(Object.keys(TONE[tone]).sort()).toEqual(
        ["fill", "ink", "inverse", "on", "soft", "solid", "wash"].sort(),
      );
    }
  });

  test("a soft surface is a fill step, with the tone as its ink", () => {
    for (const tone of TONES) {
      expect(classes(TONE[tone].soft)).toContain("bg-(--ok-fill-1)");
      expect(classes(TONE[tone].soft)).toContain(`text-${ROLE[tone]}`);
      expect(classes(TONE[tone].wash)).toContain("bg-(--ok-fill-1)");
      expect(classes(TONE[tone].wash)).toContain("text-foreground");
    }
  });

  test("a solid surface is the role with the color that sits on it", () => {
    const on = (tone: Tone) => (tone === "neutral" ? "background" : `${ROLE[tone]}-foreground`);
    for (const tone of TONES) {
      expect(classes(TONE[tone].solid)).toContain(`bg-${ROLE[tone]}`);
      expect(classes(TONE[tone].solid)).toContain(`text-${on(tone)}`);
      expect(parts(tone).on).toBe(`text-${on(tone)}`);
      expect(parts(tone).ink).toBe(`text-${ROLE[tone]}`);
      expect(parts(tone).fill).toBe(`bg-${ROLE[tone]}`);
      // A small thing on a solid surface swaps the pair: the on-color as the fill, the role as ink.
      expect(parts(tone).inverse).toBe(`bg-${on(tone)} text-${ROLE[tone]}`);
    }
  });

  test("mixes no color and fades none", () => {
    for (const tone of TONES) {
      for (const value of Object.values(TONE[tone])) {
        // `bg-info/10`, `text-foreground/60`, `bg-(--x)/20`: an opacity on a color.
        expect(value).not.toMatch(/color-mix|\/\d|\/\[/);
      }
      // Every surface draws an edge in high contrast mode, where fills are dropped.
      for (const surface of [TONE[tone].soft, TONE[tone].wash, TONE[tone].solid]) {
        expect(classes(surface)).toContain("forced-colors:border");
      }
    }
  });

  test("a tone is its own: no two tones share a surface", () => {
    for (const part of ["soft", "solid", "ink", "on", "fill", "inverse"] as const) {
      const values = TONES.map((tone) => TONE[tone][part]);
      expect(new Set(values).size).toBe(TONES.length);
    }
  });
});
