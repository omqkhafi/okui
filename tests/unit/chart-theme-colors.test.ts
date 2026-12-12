// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { contrastRatio, parseOklchString, type Oklch } from "../../app/_lib/color";
import { ACCENT_NAMES, BASE_NAMES } from "../../app/_lib/palettes";
import { generateTheme, type ThemeChoice } from "../../app/_lib/theme-gen";
import { CHART_PALETTES } from "../../registry/okui/lib/chart-core";

// The `theme` palette draws each series as `color-mix(in oklab, var(--chart-N) X%, var(--foreground))`.
// Whatever base and accent a project chose, and in light and dark, every one of the five has to
// reach 3:1 against the card the chart sits on and against the page, or the chart is hard to read.

const UI_CONTRAST = 3;

const lab = (color: Oklch) => ({
  l: color.l,
  a: color.c * Math.cos((color.h * Math.PI) / 180),
  b: color.c * Math.sin((color.h * Math.PI) / 180),
});

// `color-mix(in oklab, a X%, b)`: a straight mix of the lightness and the two opponent axes.
function mix(a: Oklch, b: Oklch, share: number): Oklch {
  const x = lab(a);
  const y = lab(b);
  const l = x.l * share + y.l * (1 - share);
  const A = x.a * share + y.a * (1 - share);
  const B = x.b * share + y.b * (1 - share);
  return { l, c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

// What the palette writes: the share of the token it keeps.
function shares(): number[] {
  return CHART_PALETTES.theme.map((value) => {
    const match = value.match(/var\(--chart-\d\) (\d+)%/);
    if (!match) throw new Error(`not a theme mix: ${value}`);
    return Number(match[1]) / 100;
  });
}

function choices(): Array<[string, ThemeChoice]> {
  const list: Array<[string, ThemeChoice]> = [];
  for (const base of BASE_NAMES) {
    list.push([`${base}`, { base: { kind: "palette", name: base }, accent: { kind: "base" } }]);
    for (const accent of ACCENT_NAMES) {
      list.push([
        `${base} + ${accent}`,
        { base: { kind: "palette", name: base }, accent: { kind: "palette", name: accent } },
      ]);
    }
  }
  return list;
}

describe("the theme palette of the charts", () => {
  test("the five colors of every base and accent reach 3:1 on the card and the page, in light and dark", () => {
    const share = shares();
    const misses: string[] = [];
    let worst = Infinity;
    for (const [name, choice] of choices()) {
      const theme = generateTheme(choice);
      for (const mode of ["light", "dark"] as const) {
        const tokens = theme[mode];
        const foreground = parseOklchString(tokens.foreground!)!;
        for (let index = 0; index < 5; index += 1) {
          const color = mix(
            parseOklchString(tokens[`chart-${index + 1}`]!)!,
            foreground,
            share[index]!,
          );
          for (const surface of ["card", "background"] as const) {
            const ratio = contrastRatio(color, parseOklchString(tokens[surface]!)!);
            worst = Math.min(worst, ratio);
            if (ratio < UI_CONTRAST) {
              misses.push(`${name} ${mode} chart-${index + 1} on ${surface}: ${ratio.toFixed(2)}`);
            }
          }
        }
      }
    }
    expect(misses).toEqual([]);
    expect(worst).toBeGreaterThanOrEqual(UI_CONTRAST);
  });

  test("the colors keep their hue: a colored accent gives colored series", () => {
    const blue = generateTheme({
      base: { kind: "palette", name: "neutral" },
      accent: { kind: "palette", name: "blue" },
    });
    const share = shares();
    const color = mix(
      parseOklchString(blue.light["chart-3"]!)!,
      parseOklchString(blue.light.foreground!)!,
      share[2]!,
    );
    expect(color.c).toBeGreaterThan(0.05);
  });
});
