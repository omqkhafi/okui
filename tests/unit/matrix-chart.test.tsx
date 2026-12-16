// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  MatrixChart,
  type MatrixChartProps,
  type MatrixChartRow,
} from "../../registry/okui/components/matrix-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/matrix-chart.tsx", "utf8");

const rows: MatrixChartRow[] = [
  { id: "2024", label: "2024", values: [1.5, -2, null, 4, 0, 3, 1, -1, 2, 5, -3, 1], total: 12 },
  { id: "2025", label: "2025", values: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], total: -4 },
];

describe("Matrix Chart", () => {
  const html = (props: Partial<MatrixChartProps> = {}) =>
    renderToStaticMarkup(<MatrixChart rows={rows} aria-label="Returns" {...props} />);

  test("is a table with a header for each column and each row", () => {
    const out = html();
    expect(out).toContain('data-slot="matrix-chart"');
    expect(out).toContain('aria-label="Returns"');
    // Twelve months and the column of the totals.
    expect(out.match(/scope="col"/g)).toHaveLength(13);
    expect(out.match(/scope="row"/g)).toHaveLength(2);
  });

  test("names each cell by row, month and value, and says so when there is none", () => {
    const out = html();
    expect(out).toContain("2024, January: 1.5");
    expect(out).toContain(`2024, March: ${en.heatmapNoData}`);
  });

  test("shows the totals only when a row has one, in a last column", () => {
    expect(html({ totalLabel: "Year" })).toContain("Year");
    const without = html({ rows: rows.map(({ total: _total, ...row }) => row) });
    expect(without).not.toContain('class="w-14');
  });

  test("selectable makes buttons, with one Tab stop", () => {
    const out = html({ selectable: true });
    expect(out.match(/aria-pressed/g)).toHaveLength(23);
    expect(out.match(/tabindex="0"/g)).toHaveLength(1);
  });

  test("takes its names from the language of the page", () => {
    const out = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <MatrixChart rows={rows} aria-label="x" />
      </MessagesProvider>,
    );
    expect(out).toContain(ar.heatmapNoData);
    expect(out).toContain("يناير");
  });

  test("is a table, not a calendar", () => {
    expect(html()).toContain("<table");
  });

  test("with no tone it takes teal above zero and rose below it, and the accent when sequential", () => {
    expect(html()).toContain(" 190)");
    expect(html()).toContain(" 10)");
    expect(html({ scale: "sequential" })).toContain("var(--ring)");
    expect(html({ tone: "success", negativeTone: "destructive" })).toContain("var(--success)");
  });

  test("the corners are the theme's", () => {
    expect(html()).toContain("--ok-radius-check");
    expect(html({ shape: "square" })).toContain("rounded-none");
  });

  test("takes a shape, a gap, a tone and the variables of the pointer", () => {
    const out = renderToStaticMarkup(
      <MatrixChart
        rows={rows}
        scale="sequential"
        tone="info"
        shape="circle"
        gap={6}
        activeScale={1.3}
        inactiveOpacity={0.5}
        aria-label="x"
      />,
    );
    expect(out).toContain("rounded-full");
    expect(out).toContain("border-spacing:6px");
    expect(out).toContain("--ok-matrix-chart-scale:1.3");
    expect(out).toContain("--ok-matrix-chart-inactive:0.5");
    expect(out).toContain("var(--info)");
  });

  test("can be loading", () => {
    const out = renderToStaticMarkup(<MatrixChart rows={rows} loading aria-label="x" />);
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain("animate-pulse");
    expect(out).toContain(en.heatmapLoading);
  });
});

describe("source", () => {
  test("is licensed and uses logical CSS only", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(source).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
  });
});
