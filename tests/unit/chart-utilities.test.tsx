// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { withBollingerBands } from "../../registry/okui/components/chart-band";
import { ChartBrush, ChartBrushLayout } from "../../registry/okui/components/chart-brush";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { movingBands, projectSeries } from "../../registry/okui/lib/chart-core";
import { trailingSpring } from "../../registry/okui/lib/chart-motion";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const day = (date: number) => new Date(Date.UTC(2026, 0, date));
const rows = [10, 20, 30, 40].map((visits, index) => ({ date: day(index + 1), visits }));

describe("the new parts of a chart", () => {
  for (const path of [
    "registry/okui/components/chart-crosshair.tsx",
    "registry/okui/components/chart-glass.tsx",
  ]) {
    test(`${path} has no physical class and no hard-coded locale`, () => {
      const source = readFileSync(path, "utf8");
      expect(findPhysical(source, path)).toEqual([]);
      expect(source).not.toMatch(/toLocale(Date|Time)?String\(|["'`]en-US["'`]/);
    });
  }

  test("the count of hidden notes is written in both languages", () => {
    expect(en.chartMoreNotes(2)).toBe("+2 more");
    expect(ar.chartMoreNotes(2)).toContain("2");
    expect(ar.chartMoreNotes(2)).not.toBe(en.chartMoreNotes(2));
  });
});

describe("Bollinger bands", () => {
  test("a window needs its whole period unless minPeriods asks for less", () => {
    expect(movingBands([10, 20, 30], 3, 2).middle).toEqual([null, null, 20]);
    expect(movingBands([10, 20, 30], 3, 2, 1).middle).toEqual([10, 15, 20]);
    // More than the period asks for nothing more than the period.
    expect(movingBands([10, 20, 30], 2, 2, 9).middle).toEqual([null, 15, 25]);
  });

  test("multiplier sets the width of the band, under its own name or as deviations", () => {
    const wide = withBollingerBands(rows, "visits", { period: 2, multiplier: 2 });
    const same = withBollingerBands(rows, "visits", { period: 2, deviations: 2 });
    expect(wide).toEqual(same);
    expect(wide[1]).toMatchObject({ visitsMiddle: 15, visitsUpper: 25, visitsLower: 5 });
  });
});

describe("a forecast", () => {
  test("linearRegression runs from the last value at the slope of the fit", () => {
    const uneven = [10, 40, 20, 50].map((visits, index) => ({ date: day(index + 1), visits }));
    const next = projectSeries(uneven, {
      xKey: "date",
      dataKey: "visits",
      method: "linearRegression",
      steps: 1,
    });
    // The fit of the four values rises 10 a day.
    expect((next.at(-1) as Record<string, unknown>).visitsProjected).toBeCloseTo(60, 6);
  });

  test("startIndex starts the forecast from an earlier row", () => {
    const next = projectSeries(rows, { xKey: "date", dataKey: "visits", steps: 3, startIndex: 1 });
    expect((next[1] as Record<string, unknown>).visitsProjected).toBe(20);
    expect((next[2] as Record<string, unknown>).visitsProjected).toBe(30);
  });
});

describe("a trailing tooltip panel", () => {
  test("less damping pulls harder, and the spring never goes slack", () => {
    expect(trailingSpring(1).stiffness).toBeGreaterThan(trailingSpring(20).stiffness);
    expect(trailingSpring(20)).toEqual({ stiffness: 100, damping: 20 });
    expect(trailingSpring(100).stiffness).toBeGreaterThanOrEqual(12);
  });
});

describe("the brush on the server", () => {
  test("the whole series is picked by default, and each handle is a slider", () => {
    const html = renderToStaticMarkup(
      <MessagesProvider lang="en">
        <ChartBrush data={rows} dataKey="visits" />
      </MessagesProvider>,
    );
    expect(html.match(/role="slider"/g)).toHaveLength(2);
    expect(html).toContain('aria-valuemax="3"');
    expect(html).toContain('aria-valuetext="1"');
    expect(html).toContain('aria-valuetext="4"');
  });

  test("a range given as dates picks the rows at those dates", () => {
    const html = renderToStaticMarkup(
      <ChartBrush data={rows} initialSelection={{ start: day(2), end: day(3) }} />,
    );
    expect(html).toContain('aria-valuenow="1"');
    expect(html).toContain('aria-valuenow="2"');
  });

  test("the layout shows everything until a range is picked", () => {
    const html = renderToStaticMarkup(
      <ChartBrushLayout data={rows} brushStrip={({ height }) => <i data-height={height} />}>
        {({ xDomain }) => <b data-domain={xDomain ? "set" : "all"} />}
      </ChartBrushLayout>,
    );
    expect(html).toContain('data-domain="all"');
    expect(html).toContain('data-height="72"');
  });
});
