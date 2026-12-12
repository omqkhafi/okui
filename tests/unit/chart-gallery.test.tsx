// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { BarChart, type BarChartProps } from "../../registry/okui/components/bar-chart";
import { ChartBrush } from "../../registry/okui/components/chart-brush";
import {
  ProfitLossLegend,
  profitLossColor,
} from "../../registry/okui/components/chart-profit-loss";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

// The options added for the examples of the gallery. Line and area draw only once they have a size, so
// their markers and overlays are checked in the browser (tests/e2e).

const data = [
  { date: new Date(Date.UTC(2026, 0, 2)), a: 3, b: 5 },
  { date: new Date(Date.UTC(2026, 0, 3)), a: 4, b: 4 },
  { date: new Date(Date.UTC(2026, 0, 4)), a: 6, b: 1 },
];

const bars = (props: Partial<BarChartProps> = {}) =>
  renderToStaticMarkup(
    <MessagesProvider lang="en">
      <BarChart
        data={data}
        x="date"
        series={[
          { key: "a", label: "A" },
          { key: "b", label: "B" },
        ]}
        aria-label="Sales"
        width={400}
        height={240}
        animate={false}
        {...props}
      />
    </MessagesProvider>,
  );

const count = (html: string, part: string) => html.split(part).length - 1;

describe("BarChart options", () => {
  test("underlay draws behind the bars and receives their places", () => {
    const html = bars({
      underlay: ({ bars: list }) => <desc data-slot="under">{list.length}</desc>,
    });
    expect(html).toContain('<desc data-slot="under">6</desc>');
    expect(html.indexOf('data-slot="under"')).toBeLessThan(html.indexOf("data-row="));
  });

  test("dimRow fades the bars of the rows it picks", () => {
    const plain = bars();
    const html = bars({ dimRow: (_, index) => index === 1 });
    expect(count(html, "opacity:1")).toBeLessThan(count(plain, "opacity:1"));
  });

  test("a gradient of your own becomes the stops of the bar", () => {
    const html = bars({ series: [{ key: "a", gradient: ["chart-3", "chart-1"] }] });
    expect(html).toContain("var(--chart-3)");
    expect(html).toContain("var(--chart-1)");
  });

  test("a series on the end axis gets a scale and figures of its own", () => {
    expect(bars()).not.toContain("bar-chart-end-axis");
    const html = bars({
      series: [{ key: "a" }, { key: "b", yAxisId: "end" }],
    });
    expect(html).toContain('data-slot="bar-chart-end-axis"');
  });

  test("an area with a pattern is filled with it", () => {
    const html = bars({ areas: [{ values: [2, 4], pattern: "diagonal-up" }] });
    expect(html).toMatch(/fill="url\(#[^)]*-area-0\)"/);
  });

  test("weekend stripes can fade at the top and the bottom", () => {
    expect(bars({ weekends: true })).not.toContain("-weekend-fade");
    expect(bars({ weekends: { fade: true } })).toContain("-weekend-fade");
  });
});

describe("ChartBrush with several keys", () => {
  const strip = (dataKey: string | string[]) =>
    renderToStaticMarkup(
      <ChartBrush
        data={data}
        dataKey={dataKey}
        selection={{ start: data[0]!.date, end: data[2]!.date }}
        aria-label="Range"
      />,
    );

  test("draws a line for each key", () => {
    expect(count(strip("a"), "<path")).toBeLessThan(count(strip(["a", "b"]), "<path"));
    expect(count(strip(["a", "b"]), 'stroke-width="1.5"')).toBe(2);
  });
});

describe("ProfitLossLegend", () => {
  test("names both sides in the language of the page", () => {
    for (const [lang, messages] of [
      ["en", en],
      ["ar", ar],
    ] as const) {
      const html = renderToStaticMarkup(
        <MessagesProvider lang={lang}>
          <ProfitLossLegend />
        </MessagesProvider>,
      );
      expect(html).toContain(messages.chartProfit);
      expect(html).toContain(messages.chartLoss);
    }
  });

  test("the sign picks the color, zero counting as profit", () => {
    expect(profitLossColor(0, "p", "l")).toBe("p");
    expect(profitLossColor(-1, "p", "l")).toBe("l");
  });

  test("uses logical CSS only", () => {
    const path = "registry/okui/components/chart-profit-loss.tsx";
    expect(findPhysical(readFileSync(path, "utf8"), path)).toEqual([]);
  });
});
