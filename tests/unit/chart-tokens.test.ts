// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ACCENT_NAMES, BASE_NAMES } from "../../app/_lib/palettes";
import { contrastRatio, parseOklchString } from "../../app/_lib/color";
import { generateTheme, TEXT_CONTRAST, UI_CONTRAST } from "../../app/_lib/theme-gen";
import { declarations, findRule } from "../../scripts/css";
import { readStyle, root } from "./helpers/files";

// The names the charts read: the colors (`--chart-*`, the shadcn names) and the chart's own sizes (`--ok-chart-*`).
const NAMES = [
  "chart-line-primary",
  "chart-line-secondary",
  "chart-positive",
  "chart-negative",
  "chart-grid",
  "chart-label",
  "chart-foreground",
  "chart-foreground-muted",
  "chart-background",
  "chart-crosshair",
  "chart-indicator-color",
  "chart-tooltip-background",
  "chart-tooltip-foreground",
  "chart-tooltip-muted",
  "chart-brush-border",
  "chart-segment-line",
  "chart-link",
  "chart-link-active",
  "chart-scale-01",
  "chart-scale-02",
  "chart-scale-03",
  "chart-scale-04",
  "chart-scale-05",
  "chart-scale-mix",
  "chart-scale-pattern-color",
  // The chart's own sizes and motion (`--ok-chart-*`), which the frame reads.
  "ok-chart-tooltip-max",
  "ok-chart-note-max",
  "ok-chart-reveal-dur",
  "ok-chart-reveal-ease",
  // The edge of a float, the glow of a series and the type of a center label (the parts of the frame).
  "ok-chart-edge",
  "ok-chart-mark-radius",
  "ok-chart-glow",
  "ok-chart-center-value",
  "ok-chart-center-label",
  // What single charts read for their own proportions.
  "ok-gauge-chart-figure",
  "ok-gauge-chart-aspect",
  "ok-gauge-chart-max",
  "ok-funnel-chart-gutter",
  "ok-heatmap-chart-halo",
];

async function tokens() {
  const layer = findRule(await readStyle("chart-tokens.css"), "@layer ok");
  return declarations(findRule(layer, ":root, .dark"));
}

// A token that is a `var(--theme-token)`, with or without a fallback, resolves to that token of the theme.
const target = (value: string) =>
  value.match(/^var\((--[\w-]+)(?:, var\(--[\w-]+\))?\)$/)?.[1]?.slice(2) ?? null;

describe("chart tokens", () => {
  test("every name is defined once, and the registry item holds the same values", async () => {
    const css = await tokens();
    expect(
      Object.keys(css)
        .map((name) => name.slice(2))
        .sort(),
    ).toEqual([...NAMES].sort());
    const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")) as {
      items: Array<{
        name: string;
        type: string;
        cssVars?: Record<string, Record<string, string>>;
        css?: Record<string, Record<string, Record<string, string>>>;
      }>;
    };
    const item = registry.items.find((entry) => entry.name === "chart-tokens")!;
    expect(item.type).toBe("registry:style");
    // In `css`, not `cssVars`, so the installer leaves the host's own :root and .dark alone.
    expect(item.cssVars).toBeUndefined();
    expect(item.css!["@layer ok"]![":root, .dark"]).toEqual(css);
    const core = registry.items.find((entry) => entry.name === "chart-core") as unknown as {
      registryDependencies: string[];
    };
    expect(core.registryDependencies).toContain("@okui/chart-tokens");
  });

  test("the scale has five distinct steps and does not hard-code a color", async () => {
    const css = await tokens();
    const steps = [1, 2, 3, 4, 5].map((n) => css[`--chart-scale-0${n}`]);
    expect(new Set(steps).size).toBe(5);
    for (const value of Object.values(css)) expect(value).not.toMatch(/#|oklch\(|rgb\(|hsl\(/);
  });

  const themes = [
    [
      "the neutral theme",
      generateTheme({ base: { kind: "palette", name: "neutral" }, accent: { kind: "base" } }),
    ],
    ...BASE_NAMES.flatMap((base) =>
      [ACCENT_NAMES[0]!, ACCENT_NAMES[Math.floor(ACCENT_NAMES.length / 2)]!].map(
        (accent) =>
          [
            `${base} with ${accent}`,
            generateTheme({
              base: { kind: "palette", name: base },
              accent: { kind: "palette", name: accent },
            }),
          ] as const,
      ),
    ),
  ] as const;

  for (const [name, theme] of themes) {
    test(`${name}: text tokens reach 4.5:1 and marks 3:1, in light and dark`, async () => {
      const css = await tokens();
      for (const mode of ["light", "dark"] as const) {
        const colors = theme[mode] as Record<string, string>;
        const seen = (token: string) => {
          const source = target(css[`--${token}`]!);
          return parseOklchString(colors[source ?? token]!)!;
        };
        const on = (token: string, surface: string) =>
          contrastRatio(seen(token), parseOklchString(colors[surface]!)!);
        for (const token of [
          "chart-label",
          "chart-foreground-muted",
          "chart-foreground",
          "chart-link-active",
        ]) {
          expect(on(token, "background")).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        }
        for (const token of ["chart-tooltip-foreground", "chart-tooltip-muted"]) {
          expect(on(token, "popover")).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        }
        for (const token of [
          "chart-crosshair",
          "chart-indicator-color",
          "chart-brush-border",
          "chart-segment-line",
          "chart-line-primary",
        ]) {
          expect(on(token, "background")).toBeGreaterThanOrEqual(UI_CONTRAST);
        }
        // Positive and negative are the success and danger tones, which a theme keeps above 4.5:1 on a card.
        for (const token of ["chart-positive", "chart-negative"]) {
          expect(on(token, "card")).toBeGreaterThanOrEqual(UI_CONTRAST);
        }
      }
    });
  }
});
