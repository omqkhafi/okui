// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  ParticleLine,
  buildRibbon,
  isDarkColor,
  lengthAtXFraction,
  sampleLine,
  timeAtProgress,
} from "../../registry/okui/components/chart-particle-line";
import { LineChart } from "../../registry/okui/components/line-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const path = "registry/okui/components/chart-particle-line.tsx";
const source = readFileSync(path, "utf8");

const data = [
  { date: new Date(Date.UTC(2026, 0, 1)), visits: 10 },
  { date: new Date(Date.UTC(2026, 0, 2)), visits: 20 },
];

/** A flat path 100 px long, as the chart draws it: from left to right, or from right to left in RTL. */
const flatPath = (rtl: boolean) => ({
  getTotalLength: () => 100,
  getPointAtLength: (at: number) => ({ x: rtl ? 100 - at : at, y: 50 }) as DOMPoint,
});

// The drawing, the WebGL reveal and the hand-off need a browser. What is checked here is the server
// render, the geometry of the sweep, and the source.
describe("ParticleLine on the server", () => {
  const html = (lang: string) =>
    renderToStaticMarkup(
      <MessagesProvider lang={lang}>
        <LineChart data={data} aria-label="Visits">
          <ParticleLine dataKey="visits" />
        </LineChart>
      </MessagesProvider>,
    );

  test("it renders inside a line chart, with no canvas and no drawing before it is measured", () => {
    expect(html("en")).toContain(en.chartKeyboardHint);
    expect(html("ar")).toContain(ar.chartKeyboardHint);
    expect(html("en")).not.toContain("<canvas");
    expect(html("en")).not.toContain("<path");
  });
});

describe("the sweep of a particle line", () => {
  test("it runs from the start edge: the left one in LTR, the right one in RTL", () => {
    for (const rtl of [false, true]) {
      const samples = sampleLine(flatPath(rtl), 10, 0, 100, rtl)!;
      expect([samples.xStart, samples.xEnd]).toEqual(rtl ? [110, 10] : [10, 110]);
      // A quarter of the plot is a quarter of the line, counted from where the path begins.
      expect(lengthAtXFraction(samples, 0)).toBe(0);
      expect(lengthAtXFraction(samples, 0.25)).toBe(25);
      expect(lengthAtXFraction(samples, 1)).toBe(100);
    }
  });

  test("a path with no length draws nothing", () => {
    expect(
      sampleLine({ ...flatPath(false), getTotalLength: () => 0 }, 0, 0, 100, false),
    ).toBeNull();
  });

  test("side -1 of the ribbon is its top in both directions, so the sheen stays lit from above", () => {
    for (const rtl of [false, true]) {
      const ribbon = buildRibbon(sampleLine(flatPath(rtl), 0, 0, 100, rtl)!, 4);
      // The first vertex: x, y, s, side, centreline x.
      expect(ribbon[3]).toBe(-1);
      expect(ribbon[1]).toBe(46);
    }
  });

  test("the reveal front reaches a point later the farther along it is, on the chart's easing", () => {
    const ease = [0.85, 0, 0.15, 1] as const;
    expect(timeAtProgress(ease, 0)).toBeCloseTo(0, 2);
    expect(timeAtProgress(ease, 0.5)).toBeCloseTo(0.5, 2);
    expect(timeAtProgress(ease, 1)).toBeCloseTo(1, 2);
    expect(timeAtProgress(ease, 0.2)).toBeLessThan(timeAtProgress(ease, 0.8));
  });

  test("a dark surface is told by its text color, in whatever color space the theme wrote it", () => {
    for (const light of ["rgb(250, 250, 250)", "oklch(0.985 0 0)", "lab(98 0 0)"]) {
      expect(isDarkColor(light)).toBe(true);
    }
    for (const dark of ["rgb(10, 10, 10)", "oklch(0.145 0 0)", "color(srgb 0.04 0.04 0.04)"]) {
      expect(isDarkColor(dark)).toBe(false);
    }
  });
});

describe("chart-particle-line source", () => {
  test("has no physical class or property", () => {
    expect(findPhysical(source, path)).toEqual([]);
  });

  test("has no hard-coded locale and no library it does not need", () => {
    expect(source).not.toMatch(/toLocale(Date|Time)?String\(/);
    expect(source).not.toMatch(/["'`]en-US["'`]/);
    expect(source).not.toMatch(/@base-ui|@radix-ui|number-flow/);
  });

  test("hands off to Line, stands still under reduced motion, and lets the WebGL context go", () => {
    expect(source).toContain('from "@/components/okui/line-chart"');
    expect(source).toContain("done || reduced || !entrance");
    expect(source).toContain("loseContext()");
    expect(source).toContain('aria-hidden="true"');
  });

  test("the timings and the sizes of the reveal are kept", () => {
    expect(source).toContain("const HEAT_FADE_S = 0.9;");
    expect(source).toContain("const MAX_PARTICLES = 14_000;");
    expect(source).toContain("const DEFAULT_EASE: Bezier = [0.85, 0, 0.15, 1];");
    expect(source).toContain("duration = LOAD_STEPS.reveal");
  });
});

describe("particle examples", () => {
  for (const effect of ["assemble", "comet", "stardust"]) {
    test(`${effect} has an Arabic version of the same code`, () => {
      const read = (suffix: string) =>
        readFileSync(`content/examples/line-chart/particle-${effect}${suffix}.tsx`, "utf8")
          .replace(/(aria-label|label)="[^"]*"/g, '$1=""')
          .replace(/\s+/g, "");
      expect(read(".ar")).toBe(read(""));
      expect(read("")).toContain(`effect="${effect}"`);
    });
  }
});
