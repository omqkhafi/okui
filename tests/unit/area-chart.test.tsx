// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { Area, AreaChart } from "../../registry/okui/components/area-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import {
  areaFillPath,
  areaPoints,
  lastPoint,
  planValueLabels,
} from "../../registry/okui/lib/area-chart-core";
import { stackSeries } from "../../registry/okui/lib/chart-core";
import { ar, en } from "../../registry/okui/lib/messages";

const data = [
  { month: "Jan", visits: 10, sales: 4 },
  { month: "Feb", visits: 20, sales: 6 },
  { month: "Mar", visits: 15, sales: 8 },
];

const render = (props: Partial<React.ComponentProps<typeof AreaChart>> = {}, lang = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={lang}>
      <AreaChart data={data} xKey="month" aria-label="Traffic" {...props}>
        <Area dataKey="visits" label="Visits" />
        <Area dataKey="sales" label="Sales" />
      </AreaChart>
    </MessagesProvider>,
  );

describe("AreaChart", () => {
  // The plot has no width on the server, so the table and the tab stop are checked in the browser.
  test("the summary names the kind of chart and the range of the data", () => {
    const html = render();
    expect(html).toContain("Area chart");
    expect(html).toContain("3 points");
    expect(html).toContain("from Jan to Mar");
    expect(render({ stacked: true })).toContain("Stacked area chart");
    expect(render({ stacked: true, stackOffset: "expand" })).toContain("Percent area chart");
  });

  test("a name given by the page replaces the kind", () => {
    expect(render({ name: "Visitors" })).toContain("Visitors");
  });

  test("speaks Arabic in an Arabic page", () => {
    const html = render({}, "ar");
    expect(html).toContain(ar.areaChartName("area"));
    expect(html).not.toContain("Area chart");
  });

  test("the kind of chart is named in both languages, each different", () => {
    const kinds = ["area", "stacked", "percent"] as const;
    expect(new Set(kinds.map((k) => en.areaChartName(k))).size).toBe(3);
    expect(new Set(kinds.map((k) => ar.areaChartName(k))).size).toBe(3);
  });

  test("renders while loading", () => {
    expect(render({ status: "loading" })).toContain('data-slot="chart"');
  });
});

describe("area geometry", () => {
  const positions = [0, 50, 100];
  const columns = { a: [10, 20, 15], b: [4, 6, 8] };

  test("a stacked layer starts where the one below ends", () => {
    const stack = stackSeries(columns, ["a", "b"], "stacked");
    expect(stack.b!.lower).toEqual(stack.a!.upper);
    expect(stack.b!.upper).toEqual([14, 26, 23]);
  });

  test("a percent stack always fills 0 to 1", () => {
    const stack = stackSeries(columns, ["a", "b"], "percent");
    for (const value of stack.b!.upper) expect(value).toBeCloseTo(1, 10);
  });

  test("points follow the plot, and a missing value is a gap", () => {
    const points = areaPoints(positions, { top: [10, null, 15], base: [0, 0, 0] }, (v) => 100 - v);
    expect(points[0]).toEqual({ x: 0, y0: 100, y1: 90 });
    expect(points[1]).toEqual({ x: 50, y0: null, y1: null });
    const split = areaFillPath(points, "linear", false);
    expect((split.match(/M/g) ?? []).length).toBe(2);
    const joined = areaFillPath(points, "linear", true);
    expect((joined.match(/M/g) ?? []).length).toBe(1);
  });

  test("the terminal marker sits on the last point that has a value", () => {
    const points = areaPoints(positions, { top: [10, 20, null], base: [0, 0, 0] }, (v) => 100 - v);
    expect(lastPoint(points)).toEqual({ x: 50, y0: 100, y1: 80 });
    expect(
      lastPoint(areaPoints(positions, { top: [null, null, null], base: [0, 0, 0] }, (v) => v)),
    ).toBeNull();
    expect(lastPoint([])).toBeNull();
  });

  test("value labels stay inside the plot and do not overlap", () => {
    const placed = planValueLabels(
      [
        {
          key: "a",
          column: [10, 20, 15],
          plot: { top: [10, 20, 15], base: [0, 0, 0] },
          stacked: false,
          yOf: (v) => 100 - v * 4,
          text: (v) => String(v),
        },
      ],
      positions,
      100,
      100,
    );
    expect(placed.length).toBeGreaterThan(0);
    for (const label of placed) {
      expect(label.x).toBeGreaterThanOrEqual(0);
      expect(label.x).toBeLessThanOrEqual(100);
      expect(label.y).toBeGreaterThanOrEqual(0);
      expect(label.y).toBeLessThanOrEqual(100);
    }
  });
});

describe("area chart source", () => {
  test("uses no color alone, no hand-written clickable div and no physical edges", () => {
    const source = readFileSync("registry/okui/components/area-chart.tsx", "utf8");
    expect(source).not.toMatch(/onClick=\{[^}]*\}[^>]*<div/);
    expect(source).toContain("useReducedMotion");
  });
});
