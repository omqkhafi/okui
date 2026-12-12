// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";

import {
  CHART_CHIP,
  CHART_FLOAT,
  CHART_FLOAT_LOOK,
  CHART_FLOAT_TEXT,
  CHART_FLOAT_VALUE,
} from "../../registry/okui/lib/chart-core";

// What a chart floats above its plot (the tooltip card, the axis chip, a callout, a marker's note)
// wears one surface from `chart-core`, made of theme tokens only, so the mode, the accent and the
// Preview settings (variant, shape, radius) reach it as they reach the Popover and the Menu.

const COMPONENTS = "registry/okui/components";
const LITERAL =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color)\(|\b(?:bg|text|border|shadow|ring|outline|fill|stroke)-(?:white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)\b/;
const PHYSICAL =
  /(?:^|[\s"'`:])-?(?:left|right|ml|mr|pl|pr|text-left|text-right|rounded-l|rounded-r|border-l|border-r)(?:-|\b)/;

const surfaces: Array<[string, string]> = [
  ["float", CHART_FLOAT],
  ...Object.entries(CHART_FLOAT_LOOK).map(([name, value]): [string, string] => [
    `float ${name}`,
    value,
  ]),
  ["chip", CHART_CHIP],
];

describe("chart floating surfaces", () => {
  test.each(surfaces)("%s has no color literal and no physical direction", (_name, value) => {
    expect(value).not.toMatch(LITERAL);
    expect(value).not.toMatch(PHYSICAL);
  });

  test("the card is the popover: its fill, text, corner and edge are tokens", () => {
    expect(CHART_FLOAT).toContain("--chart-tooltip-foreground,var(--popover-foreground)");
    expect(CHART_FLOAT).toContain("rounded-(--ok-radius-surface)");
    expect(CHART_FLOAT).toContain("--border-strong");
    for (const look of Object.values(CHART_FLOAT_LOOK)) {
      expect(look).toContain("--chart-tooltip-background,var(--popover)");
    }
  });

  test("each look of the fields draws the card as the Popover does", () => {
    expect(CHART_FLOAT_LOOK.outline).toContain("border-(--ok-edge)");
    expect(CHART_FLOAT_LOOK.soft).toContain("border-transparent");
    expect(CHART_FLOAT_LOOK.soft).toContain("ok-lit");
    expect(CHART_FLOAT_LOOK.soft).toMatch(/shadow-(?:md|lg|xl)/);
    expect(CHART_FLOAT_LOOK.bare).toContain("border-transparent");
    expect(CHART_FLOAT_LOOK.bare).toContain("shadow-none");
  });

  test("the chip is the inverse pair of the theme, in the corner of its surfaces", () => {
    expect(CHART_CHIP).toContain("--chart-foreground,var(--foreground)");
    expect(CHART_CHIP).toContain("--chart-background,var(--background)");
    expect(CHART_CHIP).toContain("rounded-(--ok-radius-surface)");
  });

  test("the card wraps its text, and a value keeps to one line", () => {
    expect(CHART_FLOAT).toMatch(/max-w-\[min\(24rem,calc\(100vw-2rem\)\)\]/);
    expect(CHART_FLOAT).toContain("whitespace-normal");
    expect(CHART_FLOAT).toContain("break-words");
    expect(CHART_FLOAT).not.toContain("nowrap");
    expect(CHART_FLOAT_TEXT).toContain("min-w-0");
    expect(CHART_FLOAT_TEXT).toContain("[overflow-wrap:anywhere]");
    expect(CHART_FLOAT_VALUE).toContain("shrink-0");
    expect(CHART_FLOAT_VALUE).toContain("whitespace-nowrap");
  });

  test("the tooltip parts use them: names and notes wrap, values do not", () => {
    const chart = readFileSync(`${COMPONENTS}/chart.tsx`, "utf8");
    const bars = readFileSync(`${COMPONENTS}/bar-chart.tsx`, "utf8");
    for (const source of [chart, bars]) {
      expect(source).toContain("CHART_FLOAT_TEXT");
      expect(source).toContain("CHART_FLOAT_VALUE");
    }
    expect(chart).toContain("note.description");
    expect(chart).toMatch(
      /CHART_FLOAT_TEXT,\s*"text-\(color:--chart-tooltip-muted,var\(--muted-foreground\)\)",?\s*\)\}\s*>\s*\{note\.description\}/,
    );
  });

  test("no chart component writes the card or the chip out again", () => {
    const files = readdirSync(COMPONENTS).filter((name) => /chart/.test(name));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(`${COMPONENTS}/${file}`, "utf8");
      // The brush window is drawn in the plot, not floated above it: its handles keep their own edge.
      if (file !== "chart-brush.tsx") {
        expect(`${file}: ${/--ok-edge:/.test(source)}`).toBe(`${file}: false`);
      }
      expect(`${file}: ${LITERAL.test(source.replace(/\/\/.*$/gm, ""))}`).toBe(`${file}: false`);
    }
  });
});
