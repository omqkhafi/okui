// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { parseOklchString, toSrgb, type Oklch, type Rgb } from "../../app/_lib/color";
import { BASE_NAMES } from "../../app/_lib/palettes";
import { generateTheme, type Tokens } from "../../app/_lib/theme-gen";
import { declarations, findRule } from "../../scripts/css";
import { readStyle } from "./helpers/files";

const nodes = await readStyle("foundation.css");
const layer = findRule(nodes, "@layer ok");
const root = declarations(findRule(layer, ":where(:root)"));
const dark = declarations(findRule(layer, ":where(.dark)"));

// What a step must clear. A step reads against the one below it (the surface for the first), and
// the strong fill is a box that has to be seen: the 3:1 of a graphical object.
const STEP = 1.05;
const STRONG = 3;

const FILLS = ["1", "2", "3", "4", "strong"] as const;
const SURFACES = ["sunken", "page", "raised", "float", "modal"] as const;

/** The share of the text color a fill token washes in, read from the token itself. */
function share(name: string): number {
  const match = /^color-mix\(in oklab, var\(--foreground\) (\d+)%, transparent\)$/.exec(
    root[name] ?? "",
  );
  if (!match) throw new Error(`not a wash of the text color: ${name} = ${root[name]}`);
  return Number(match[1]) / 100;
}

const rgb = (value: string): Rgb => toSrgb(parseOklchString(value) as Oklch);

// The browser composites the wash over what is behind it in sRGB.
const over = (top: Rgb, below: Rgb, alpha: number): Rgb =>
  top.map((channel, i) => channel * alpha + below[i]! * (1 - alpha)) as Rgb;

const lum = (color: Rgb) => {
  const [r, g, b] = color.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  ) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: Rgb, b: Rgb) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

// Linear in OKLab, as `color-mix(in oklab, …)` is.
function oklab({ l, c, h }: Oklch): [number, number, number] {
  const rad = (h * Math.PI) / 180;
  return [l, c * Math.cos(rad), c * Math.sin(rad)];
}
function mixOklab(a: Oklch, b: Oklch, shareOfB: number): Oklch {
  const [l1, a1, b1] = oklab(a);
  const [l2, a2, b2] = oklab(b);
  const [l, x, y] = [l1, a1, b1].map(
    (v, i) => v * (1 - shareOfB) + [l2, a2, b2][i]! * shareOfB,
  ) as [number, number, number];
  return { l, c: Math.hypot(x, y), h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 };
}

/** The five surfaces of a theme in a mode, by the formulas the tokens hold. */
function surfaces(tokens: Tokens, mode: "light" | "dark"): Record<(typeof SURFACES)[number], Rgb> {
  const color = (name: string) => parseOklchString(tokens[name]!) as Oklch;
  const lifted = (name: "float" | "modal") => {
    const mix =
      /^color-mix\(in oklab, var\(--popover\), var\(--popover-foreground\) (\d+)%\)$/.exec(
        dark[`--ok-surface-${name}`] ?? "",
      );
    expect(root[`--ok-surface-${name}`]).toBe("var(--popover)");
    expect(mix).not.toBeNull();
    return toSrgb(
      mode === "dark"
        ? mixOklab(color("popover"), color("popover-foreground"), Number(mix![1]) / 100)
        : color("popover"),
    );
  };
  return {
    sunken: rgb(tokens["muted"]!),
    page: rgb(tokens["background"]!),
    raised: rgb(tokens["card"]!),
    float: lifted("float"),
    modal: lifted("modal"),
  };
}

test("the surface tokens read the theme's own roles", () => {
  expect(root["--ok-surface-sunken"]).toBe("var(--muted)");
  expect(root["--ok-surface-page"]).toBe("var(--background)");
  expect(root["--ok-surface-raised"]).toBe("var(--card)");
});

// Layer rule 7: in the dark a higher level is a lighter surface, so a menu opened inside a dialog
// reads on it. In light every overlay is white and the shadow does the work.
test("in the dark a higher level is a lighter surface", () => {
  const theme = generateTheme({
    base: { kind: "palette", name: BASE_NAMES[0]! },
    accent: { kind: "base" },
  });
  const s = surfaces(theme.dark, "dark");
  const light = (rgbValue: Rgb) => lum(rgbValue);
  expect(light(s.raised)).toBeGreaterThan(light(s.page));
  expect(light(s.modal)).toBeGreaterThan(light(s.raised));
  expect(light(s.float)).toBeGreaterThan(light(s.modal));
});

test("the overlay edge is clear in light and a faint line of the text color in dark", () => {
  expect(root["--ok-edge-overlay"]).toBe("transparent");
  expect(dark["--ok-edge-overlay"]).toBe("color-mix(in oklab, var(--foreground) 12%, transparent)");
});

test("fills step up", () => {
  const shares = FILLS.map((fill) => share(`--ok-fill-${fill}`));
  expect(shares).toEqual([...shares].sort((a, b) => a - b));
  expect(new Set(shares).size).toBe(shares.length);
});

describe.each(BASE_NAMES)("fills on the %s base", (name) => {
  const theme = generateTheme({
    base: { kind: "palette", name },
    accent: { kind: "base" },
  });
  describe.each(["light", "dark"] as const)("%s", (mode) => {
    const tokens = theme[mode];
    const text = rgb(tokens["foreground"]!);
    test.each(SURFACES)("each step is told from the one below on %s", (surface) => {
      const base = surfaces(tokens, mode)[surface];
      let below = base;
      for (const fill of FILLS) {
        const current = over(text, base, share(`--ok-fill-${fill}`));
        expect(ratio(current, below)).toBeGreaterThanOrEqual(STEP);
        below = current;
      }
    });
    test.each(SURFACES)("the strong fill reaches 3:1 on %s", (surface) => {
      const base = surfaces(tokens, mode)[surface];
      expect(ratio(over(text, base, share("--ok-fill-strong")), base)).toBeGreaterThanOrEqual(
        STRONG,
      );
    });
  });
});
