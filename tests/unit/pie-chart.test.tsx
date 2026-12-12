// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendProgress,
  ChartLegendValue,
} from "../../registry/okui/components/chart-legend";
import {
  PieCenter,
  PieChart,
  type PieChartProps,
  PieSlice,
  PieTicks,
} from "../../registry/okui/components/pie-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const data = [
  { label: "Electronics", value: 4250 },
  { label: "Clothing", value: 3120, color: "#a855f7" },
  { label: "Food", value: 2100 },
];

const render = (
  props: Partial<PieChartProps> = {},
  locale: "en" | "ar" = "en",
  children?: React.ReactNode,
) =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <PieChart data={data} size={200} aria-label="Sales" {...props}>
        {children ?? data.map((_, index) => <PieSlice key={index} index={index} />)}
      </PieChart>
    </MessagesProvider>,
  );

describe("PieChart markup", () => {
  test("it is one named tab stop, with a hidden drawing, a summary and a hint", () => {
    const html = render();
    expect(html).toContain('role="group"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('aria-label="Sales"');
    expect(html).toContain('aria-roledescription="chart"');
    expect(html).toMatch(/<svg aria-hidden="true"/);
    expect(html).toContain("Pie chart: 3 slices, 9,470 in total.");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain(en.pieChartHint);
  });

  test("a donut says so, and a name of your own replaces the default", () => {
    expect(render({ innerRadius: 50 })).toContain("Donut chart: 3 slices");
    expect(render({ name: "Revenue" })).toContain("Revenue: 3 slices");
  });

  test("every slice is in a table with its value and share", () => {
    const html = render();
    expect(html).toContain("<caption>");
    expect(html).toContain('<th scope="col">Slice</th>');
    expect(html).toContain('<th scope="row">Electronics</th><td>4,250</td><td>45%</td>');
    expect(html).toContain('<th scope="row">Food</th><td>2,100</td><td>22%</td>');
  });

  test("format writes the values of the table", () => {
    const html = render({ format: (value) => `$${value}` });
    expect(html).toContain("<td>$4250</td>");
  });

  test("the name comes from aria-labelledby too, and the language of the page sets the words", () => {
    const html = render({ "aria-label": undefined, "aria-labelledby": "title" }, "ar");
    expect(html).toContain('aria-labelledby="title"');
    expect(html).toContain(ar.pieChartHint);
    expect(html).not.toContain(en.pieChartHint);
    expect(html).toContain("رسم دائري");
  });

  test("it is transparent: no surface classes are drawn by default", () => {
    const html = render();
    expect(html).not.toMatch(/bg-card|border /);
  });

  test("slices are drawn, hover areas first, then the visible shape that takes no pointer", () => {
    const html = render();
    expect(html.match(/fill="transparent"/g)).toHaveLength(3);
    expect(html.match(/pointer-events="none"/g)).toHaveLength(3);
  });

  test("the center shows the total in a donut, and nothing in a solid pie", () => {
    const donut = render({ innerRadius: 50 }, "en", [
      ...data.map((_, index) => <PieSlice key={index} index={index} />),
      <PieCenter key="center" />,
    ]);
    expect(donut).toContain(">Total<");
    expect(donut).toContain("chart-center");
    const solid = render({}, "en", [
      ...data.map((_, index) => <PieSlice key={index} index={index} />),
      <PieCenter key="center" />,
    ]);
    expect(solid).not.toContain(">Total<");
  });

  test("the center takes its words from the language of the page", () => {
    const html = render({ innerRadius: 50 }, "ar", [
      ...data.map((_, index) => <PieSlice key={index} index={index} />),
      <PieCenter key="center" />,
    ]);
    expect(html).toContain(`>${ar.pieChartTotal}<`);
  });

  test("a ring of ticks replaces the slices", () => {
    const html = render({ innerRadius: 50 }, "en", <PieTicks />);
    expect(html.match(/<line/g)?.length).toBeGreaterThan(80);
    expect(html).toContain('stroke-linecap="round"');
  });

  test("without a size it fills its parent and stays square", () => {
    const html = render({ size: undefined });
    expect(html).toContain("aspect-square");
    expect(html).toContain("w-full");
  });
});

describe("PieChart direction", () => {
  test("the drawing is mirrored in a right-to-left page and not in a left-to-right one", () => {
    expect(render({ dir: "ltr" })).toContain('transform="translate(100, 100)"');
    expect(render({ dir: "rtl" })).toContain('transform="translate(100, 100) scale(-1, 1)"');
  });
});

describe("PieChart look", () => {
  test("slices take the series colors of the theme, in order, unless they have their own", () => {
    const html = render();
    expect(html).toContain("--ok-series-1");
    expect(html).toContain("--ok-series-3");
    expect(html).toContain("#a855f7");
  });

  test("the palette and colors set the default colors", () => {
    expect(render({ palette: "sunset" })).toContain("oklch(0.58 0.2 25)");
    const html = render({ colors: ["chart-4", "chart-5", "chart-2"] });
    expect(html).toContain("var(--chart-4)");
    expect(html).toContain("var(--chart-2)");
  });
});

describe("ChartLegend", () => {
  const items = [
    { label: "Direct", value: 450, maxValue: 1200, color: "#0ea5e9" },
    { label: "Organic", value: 325, maxValue: 1200, color: "#a855f7" },
  ];
  const legend = (locale: "en" | "ar" = "en") =>
    renderToStaticMarkup(
      <MessagesProvider lang={locale}>
        <ChartLegend items={items} title="Traffic">
          <ChartLegendItem>
            <ChartLegendMarker />
            <ChartLegendLabel />
            <ChartLegendValue />
            <ChartLegendProgress />
          </ChartLegendItem>
        </ChartLegend>
      </MessagesProvider>,
    );

  test("it is a named group with a row for each item", () => {
    const html = legend();
    expect(html).toContain('role="group"');
    expect(html).toContain("Traffic");
    expect(html.match(/data-slot="chart-legend-item"/g)).toHaveLength(2);
    expect(html).toContain("Direct");
    expect(html).toContain("Organic");
    expect(html).toContain("background-color:#0ea5e9");
  });

  test("each row has a progress bar that reads its share of the maximum", () => {
    const html = legend();
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="450"');
    expect(html).toContain('aria-valuemax="1200"');
  });
});

describe("pie chart sources", () => {
  const files = [
    "../../registry/okui/components/pie-chart.tsx",
    "../../registry/okui/components/chart-legend.tsx",
    "../../registry/okui/lib/pie-chart-core.ts",
  ].map((path) => new URL(path, import.meta.url).pathname);

  test("every file starts with the license line and has no physical direction", () => {
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0\n"), file).toBe(true);
      expect(findPhysical(source, file), file).toEqual([]);
    }
  });

  test("no sentence is written inline: the words come from the messages", () => {
    const source = readFileSync(files[0]!, "utf8");
    expect(source).not.toMatch(/>\s*(Total|Pie chart|Donut chart)\s*</);
  });

  test("the messages have the same keys in both languages", () => {
    const keys = (messages: Record<string, unknown>) =>
      Object.keys(messages).filter((key) => key.startsWith("pieChart"));
    expect(keys(ar).sort()).toEqual(keys(en).sort());
    expect(keys(en).length).toBeGreaterThan(5);
  });
});
