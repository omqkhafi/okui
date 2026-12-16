// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  BarChart,
  BarChartLoading,
  type BarChartProps,
} from "../../registry/okui/components/bar-chart";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const data = [
  { month: "Jan", a: 3, b: 5, low: 1, mid: 2 },
  { month: "Feb", a: -2, b: 4, low: 0, mid: 1 },
  { month: "Mar", a: 6, b: 1, low: 2, mid: 3 },
];

const render = (props: Partial<BarChartProps> = {}, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <BarChart
        data={data}
        x="month"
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

const xs = (html: string, rowTag = /data-row="(\d)"[^>]*>\s*<g[^>]*>\s*<path d="M([\d.]+)/g) =>
  [...html.matchAll(rowTag)].map((match) => ({ row: Number(match[1]), x: Number(match[2]) }));

describe("BarChart markup", () => {
  test("it is one named tab stop, with a hidden drawing, a summary and a hint", () => {
    const html = render();
    expect(html).toContain('role="group"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('aria-label="Sales"');
    expect(html).toContain('aria-roledescription="chart"');
    expect(html).toMatch(/<svg aria-hidden="true"/);
    expect(html).toContain("Bar chart: 2 series, 3 points, from Jan to Mar.");
    expect(html).toContain('aria-live="polite"');
  });

  test("every value is in a table, with a column for each series", () => {
    const html = render();
    expect(html).toContain("<caption>");
    expect(html).toContain('<th scope="col">A</th>');
    expect(html).toContain('<th scope="col">B</th>');
    expect(html).toContain('<th scope="row">Feb</th><td>-2</td><td>4</td>');
  });

  test("a stacked chart adds a total, and details add their own columns", () => {
    const html = render({
      stacked: true,
      details: [{ label: "Low", key: "low" }],
    });
    expect(html).toContain('<th scope="col">Total</th>');
    expect(html).toContain('<th scope="col">Low</th>');
  });

  test("the name comes from aria-labelledby too, and the language of the page sets the words", () => {
    const html = render({ "aria-label": undefined, "aria-labelledby": "title" }, "ar");
    expect(html).toContain('aria-labelledby="title"');
    expect(html).toContain(ar.chartDataTableCaption);
    expect(html).not.toContain(en.chartDataTableCaption);
  });

  test("a loading chart is busy and draws no bars", () => {
    const html = render({ loading: true });
    expect(html).toContain('aria-busy="true"');
    expect(html).not.toContain("data-row=");
  });

  test("with no rows it says there is no data", () => {
    expect(render({ data: [] })).toContain(en.chartNoData);
  });

  test("a value that is missing leaves a gap, and the table says there is no value", () => {
    const html = render({ data: [{ month: "Jan", a: null, b: 2 }] });
    expect(html).toContain(en.chartNoValue);
  });
});

describe("BarChart direction", () => {
  test("the first category is at the start edge: left in English, right in Arabic", () => {
    const ltr = xs(render({ series: [{ key: "a" }], dir: "ltr" }));
    const rtl = xs(render({ series: [{ key: "a" }], dir: "rtl" }));
    expect(ltr.find((bar) => bar.row === 0)!.x).toBeLessThan(ltr.find((bar) => bar.row === 2)!.x);
    expect(rtl.find((bar) => bar.row === 0)!.x).toBeGreaterThan(
      rtl.find((bar) => bar.row === 2)!.x,
    );
  });

  test("the value axis is at the start edge, so its names move to the other side in RTL", () => {
    const anchor = (html: string) =>
      html.match(/text-anchor="(\w+)"[^>]*>-?\d+<\/text>/)?.[1] ?? "none";
    expect(anchor(render({ dir: "ltr" }))).toBe("end");
    expect(anchor(render({ dir: "rtl" }))).toBe("start");
  });

  test("horizontal bars run from the start edge: toward the right in English, the left in Arabic", () => {
    const first = (html: string) => Number(html.match(/<path d="M([\d.]+)/)?.[1]);
    const ltr = first(render({ orientation: "horizontal", series: [{ key: "b" }], dir: "ltr" }));
    const rtl = first(render({ orientation: "horizontal", series: [{ key: "b" }], dir: "rtl" }));
    expect(ltr).toBeLessThan(200);
    expect(rtl).toBeGreaterThan(200);
  });
});

describe("BarChart options", () => {
  test("stacking puts one bar in each category, side by side otherwise", () => {
    const count = (html: string) => (html.match(/data-row=/g) ?? []).length;
    expect(count(render())).toBe(6);
    expect(count(render({ stacked: true }))).toBe(6);
    const stacked = xs(render({ stacked: true }));
    const first = stacked.filter((bar) => bar.row === 0);
    expect(new Set(first.map((bar) => bar.x)).size).toBe(1);
  });

  test("squares, lollipops and depth draw their own shapes", () => {
    expect(render({ variant: "squares", series: [{ key: "b" }] })).toContain("<rect");
    expect(render({ variant: "lollipop", series: [{ key: "b" }] })).toContain("<circle");
    expect(
      render({ depth: true, series: [{ key: "b" }], data: data.filter((r) => r.a > 0) }),
    ).toContain("url(#");
  });

  test("a pattern or a dither goes in a definition the bars point to", () => {
    expect(render({ series: [{ key: "a", pattern: "dots" }] })).toContain("<pattern");
    expect(render({ series: [{ key: "a", dither: true }] })).toContain("<pattern");
  });

  test("a whisker, a tick and a reference are drawn", () => {
    const html = render({
      series: [{ key: "b" }],
      whisker: { low: "low", high: "mid" },
      ticks: [{ key: "mid" }],
      references: [{ value: 3, label: "Target" }],
    });
    expect(html).toContain("Target");
    expect(html.match(/<line/g)!.length).toBeGreaterThan(
      render({ series: [{ key: "b" }] }).match(/<line/g)!.length,
    );
  });

  test("value labels are drawn and hidden from a screen reader", () => {
    const html = render({ valueLabels: true, series: [{ key: "b" }] });
    expect(html).toMatch(/<text aria-hidden="true"[^>]*>5<\/text>/);
  });

  test("a range bar floats from its base key", () => {
    const html = render({ series: [{ key: "mid", baseKey: "low" }] });
    expect(html).toContain('<th scope="col">mid</th>');
    expect(html.match(/data-row=/g)).toHaveLength(3);
  });
});

describe("BarChart look", () => {
  test("the palette sets the default colors of the series", () => {
    expect(render({ palette: "sunset" })).toContain("oklch(0.58 0.2 25)");
    expect(render({ palette: "default" })).toContain("oklch(0.55 0.2 277)");
    expect(render()).toContain("var(--chart-1)");
    expect(render()).not.toContain("oklch(");
    expect(render({ palette: "sunset", series: [{ key: "a", color: "chart-2" }] })).toContain(
      "var(--chart-2)",
    );
  });

  test("colors by place come before the palette, and a series' own color before both", () => {
    const html = render({
      colors: ["chart-4", "chart-5"],
      palette: "sunset",
    });
    expect(html).toContain("var(--chart-4)");
    expect(html).not.toContain("oklch(0.58 0.2 25)");
    const own = render({ colors: ["chart-4"], series: [{ key: "a", color: "chart-2" }] });
    expect(own).toContain("var(--chart-2)");
    expect(own).not.toContain('fill="var(--chart-4)"');
  });

  test("a grid can be dashed and faded toward its ends", () => {
    // As in the reference: dashed 4 and 4, and clear toward both ends, unless asked otherwise.
    const plain = render();
    expect(plain).toContain('stroke-dasharray="4 4"');
    expect(plain).toMatch(/stroke="url\(#[^)]*-fade-h\)"/);
    expect(plain).toMatch(/<linearGradient[^>]*gradientUnits="userSpaceOnUse"/);
    expect(plain).toContain('offset="0.1" stop-opacity="1"');
    expect(plain).toContain("var(--chart-grid, var(--border))");
    const solid = render({ grid: { dashed: false, fade: false } });
    expect(solid).not.toContain("stroke-dasharray");
    expect(solid).not.toMatch(/stroke="url\(#[^)]*-fade-h\)"/);
    expect(render({ grid: false })).not.toContain("--chart-grid");
  });

  test("the value figures and the category names turn off one by one", () => {
    const figures = (html: string) =>
      (html.match(/tabular-nums[^>]*>-?\d+K?<\/text>/g) ?? []).length;
    expect(figures(render())).toBeGreaterThan(0);
    const noValue = render({ axes: { value: false } });
    expect(figures(noValue)).toBe(0);
    expect(noValue).toContain(">Jan</text>");
    const noCategory = render({ axes: { category: false } });
    expect(noCategory).not.toContain(">Jan</text>");
    expect(figures(noCategory)).toBeGreaterThan(0);
    const none = render({ axes: false });
    expect(none).not.toContain(">Jan</text>");
    expect(figures(none)).toBe(0);
  });

  test("a band stands behind the active category with highlight, and only then", () => {
    expect(render({ highlight: true })).not.toContain("bar-chart-highlight");
    expect(render({ highlight: true, activeIndex: 1 })).toContain("bar-chart-highlight");
    expect(render({ activeIndex: 1 })).not.toContain("bar-chart-highlight");
  });

  test("a gradient series fills its bars from a gradient to the color", () => {
    const html = render({ series: [{ key: "a", gradient: true }] });
    expect(html).toMatch(/fill="url\(#[^)]*-gradient-0-0\)"/);
    expect(html).toMatch(/<linearGradient id="[^"]*-gradient-0-0"/);
    expect(render({ series: [{ key: "a" }] })).not.toContain("-gradient-");
  });

  test("the chart is transparent by default, and surface gives it the look of a Card", () => {
    const root = (html: string) =>
      html.match(/^<div data-slot="bar-chart"[^>]*class="([^"]*)"/)?.[1]?.split(" ") ?? [];
    const bare = root(render());
    for (const token of [
      "bg-card",
      "border",
      "p-4",
      "shadow-xs",
      "rounded-(--ok-radius-surface-lg)",
    ]) {
      expect(bare).not.toContain(token);
    }
    expect(bare).toContain("text-foreground");
    const raised = root(render({ surface: true }));
    for (const token of ["bg-card", "border", "border-transparent", "shadow-md", "p-4"]) {
      expect(raised).toContain(token);
    }
    expect(raised).toContain("rounded-(--ok-radius-surface-lg)");
    expect(raised).not.toContain("text-foreground");
  });

  test("the surface wears the look of the page: soft or bare", () => {
    const rootClass = (variant?: "outline" | "soft" | "bare") => {
      const chart = render({ surface: true });
      const html = variant
        ? renderToStaticMarkup(
            <FieldLookProvider variant={variant}>
              <BarChart
                data={data}
                x="month"
                series={[{ key: "a" }]}
                aria-label="Sales"
                width={400}
                height={240}
                animate={false}
                surface
              />
            </FieldLookProvider>,
          )
        : chart;
      return html.match(/^<div data-slot="bar-chart"[^>]*class="([^"]*)"/)?.[1]?.split(" ") ?? [];
    };
    expect(rootClass()).not.toContain("shadow-xs");
    expect(rootClass()).toContain("shadow-md");
    expect(rootClass("soft")).toContain("shadow-md");
    expect(rootClass("soft")).toContain("border-transparent");
    expect(rootClass("bare")).toContain("bg-transparent");
    expect(rootClass("bare")).not.toContain("bg-card");
  });

  test("the grid is softer than a reference line", () => {
    const html = render({ references: [{ value: 3 }] });
    expect(html).toContain("var(--chart-grid, var(--border))");
    expect(html).toContain("stroke-foreground/25");
  });

  test("the margins follow the axes that are shown", () => {
    const start = (html: string) => Number(html.match(/<g transform="translate\(([\d.]+) /)?.[1]);
    expect(start(render({ axes: { value: false } }))).toBeLessThan(start(render()));
  });
});

const days = Array.from({ length: 14 }, (_, index) => ({
  day: new Date(2026, 9, 5 + index),
  n: index + 1,
}));
const renderDays = (props: Partial<BarChartProps> = {}) =>
  render({ data: days, x: "day", series: [{ key: "n", label: "N" }], ...props });
const count = (html: string, needle: string) => html.split(needle).length - 1;

describe("BarChart legend and label", () => {
  test("the legend is a toggle for each series, all pressed", () => {
    const html = render();
    expect(html).toContain('data-slot="bar-chart-legend"');
    expect(html).toContain('aria-label="Series"');
    expect(count(html, 'aria-pressed="true"')).toBe(2);
  });

  test("one series has no legend unless asked, and legend false hides it", () => {
    expect(render({ series: [{ key: "a" }] })).not.toContain("bar-chart-legend");
    expect(render({ series: [{ key: "a" }], legend: true })).toContain("bar-chart-legend");
    expect(render({ legend: false })).not.toContain("bar-chart-legend");
  });

  test("the label has a title, a divider, a row for each series and the extra figures", () => {
    const html = render({ activeIndex: 1, details: [{ label: "Low", key: "low" }] });
    expect(html).toContain('data-slot="bar-chart-tooltip"');
    expect(html).toContain("Feb");
    // The anatomy of the reference: a header with a rule, then a row for each series.
    expect(html).toContain("border-b border-foreground/10 px-3.5 py-2.5");
    expect(html).toContain("space-y-2 px-3.5 py-3");
    expect(html).toContain("size-2 shrink-0 rounded-full");
    expect(html).toContain(">A<");
    expect(html).toContain(">B<");
    expect(html).toContain(">Low<");
  });

  test("the label waits, faded out, when nothing is active, and a false tooltip draws none", () => {
    // Mounted only while there is something to show.
    expect(render()).not.toContain("bar-chart-tooltip");
    expect(render({ activeIndex: 1 })).toContain("bar-chart-tooltip");
    expect(render({ tooltip: false, activeIndex: 1 })).not.toContain("bar-chart-tooltip");
  });
});

describe("BarChart overlays", () => {
  test("a trend line is drawn for a series, or for each of several, never in a stack", () => {
    expect(render()).not.toContain("bar-chart-trend");
    expect(render({ trend: true })).toContain('data-slot="bar-chart-trend"');
    expect(
      count(render({ trend: [{ series: "a" }, { series: "b" }] }), 'data-slot="bar-chart-trend"'),
    ).toBe(2);
    expect(render({ trend: true, stacked: true })).not.toContain("bar-chart-trend");
  });

  test("a trend can be dashed, solid, a gradient, and faded", () => {
    expect(render({ trend: true })).toContain('stroke-dasharray="6 4"');
    expect(render({ trend: { style: "solid" } })).not.toContain('stroke-dasharray="6 4"');
    const gradient = render({ trend: { style: "gradient" } });
    expect(gradient).toMatch(/stroke="url\(#[^)]*-trend-0\)"/);
    expect(gradient).toContain("var(--chart-5");
    expect(render({ trend: { fade: true } })).toContain('stop-opacity="0"');
  });

  test("weekends stripe the weekend days of a chart of dates", () => {
    const html = renderDays({ weekends: true });
    expect(count(html, 'data-slot="bar-chart-weekend"')).toBe(4);
    expect(html).toMatch(/fill="url\(#[^)]*-weekend\)"/);
    expect(count(renderDays({ weekends: { days: [1] } }), 'data-slot="bar-chart-weekend"')).toBe(2);
    expect(renderDays({ weekends: { fill: "solid" } })).not.toMatch(/url\(#[^)]*-weekend\)/);
    expect(renderDays()).not.toContain("bar-chart-weekend");
  });

  test("a deadline is a line at a day with a name", () => {
    const html = renderDays({ deadline: { date: new Date(2026, 9, 15), label: "Due" } });
    expect(html).toContain('data-slot="bar-chart-deadline"');
    expect(html).toContain(">Due<");
    const missing = renderDays({ deadline: { date: new Date(2030, 0, 1), label: "Due" } });
    expect(missing).not.toContain("bar-chart-deadline");
  });

  test("an area is a band over some values or some categories", () => {
    const html = render({
      areas: [
        { values: [1, 3], label: "Range" },
        { categories: ["Feb", "Mar"], dashed: true },
        { categories: ["Nope", "Mar"] },
      ],
    });
    expect(count(html, 'data-slot="bar-chart-area"')).toBe(2);
    expect(html).toContain(">Range<");
    expect(html).toContain('stroke-dasharray="4 4"');
  });

  test("a crosshair follows the active category and is not drawn before one", () => {
    expect(render({ crosshair: true })).not.toContain("bar-chart-crosshair");
    expect(render({ crosshair: true, activeIndex: 1 })).toContain(
      'data-slot="bar-chart-crosshair"',
    );
    expect(render({ activeIndex: 1 })).not.toContain("bar-chart-crosshair");
  });
});

describe("BarChart grid, axes and bars", () => {
  const lines = (html: string) => count(html, "<line ");

  test("the grid has lines between categories, stronger lines and can drop the value lines", () => {
    const plain = lines(render({ axes: false }));
    expect(lines(render({ axes: false, grid: { categories: true } }))).toBe(plain + 2);
    expect(lines(render({ axes: false, grid: { emphasis: [2] } }))).toBe(plain + 1);
    expect(render({ axes: false, grid: { emphasis: [2] } })).toContain("--chart-foreground-muted");
    expect(lines(render({ axes: false, grid: { values: false } }))).toBeLessThan(plain);
  });

  test("the category names can be capped, by width, or all written", () => {
    const many = Array.from({ length: 12 }, (_, index) => ({ month: `M${index}`, a: index }));
    const names = (html: string) => (html.match(/>M\d+</g) ?? []).length;
    const base = { data: many, series: [{ key: "a" }] };
    // The table has a cell for each name, so count only the axis text, which is aria-hidden.
    const axis = (html: string) =>
      (html.match(/<text aria-hidden="true"[^>]*>M\d+<\/text>/g) ?? []).length;
    expect(axis(render({ ...base, axes: { maxLabels: 3 } }))).toBe(3);
    expect(axis(render({ ...base, axes: { maxLabels: { base: 2, sm: 5 } } }))).toBe(2);
    expect(axis(render({ ...base, axes: { showAll: true } }))).toBe(12);
    expect(names(render(base))).toBeGreaterThan(0);
  });

  test("the value axis can be asked for about so many figures", () => {
    const figures = (html: string) =>
      (html.match(/<text aria-hidden="true"[^>]*text-anchor="end"[^>]*>/g) ?? []).length;
    expect(figures(render({ axes: { ticks: 2 } }))).toBeLessThan(
      figures(render({ axes: { ticks: 8 } })),
    );
  });

  test("an outline is a line inside each bar, in its color or one of its own", () => {
    const own = render({ series: [{ key: "a", outline: 2 }], cap: "square" });
    expect(own).toContain('stroke-width="2"');
    const colored = render({
      series: [{ key: "a", outline: { width: 1, color: "var(--foreground)" } }],
    });
    expect(colored).toContain('stroke="var(--foreground)"');
    expect(render({ series: [{ key: "a" }] })).not.toContain('fill="none" stroke');
  });

  test("depth has a shadow under each block, a sweep on a chosen row, and options to turn them off", () => {
    const one = {
      data: [
        { month: "Jan", a: 5 },
        { month: "Feb", a: 8 },
      ],
      series: [{ key: "a" }],
    };
    expect(render({ ...one, depth: true })).toContain("<ellipse");
    expect(render({ ...one, depth: { ground: 0 } })).not.toContain("<ellipse");
    const pulse = render({ ...one, depth: { pulse: 1 } });
    expect(pulse).toMatch(/clipPath id="[^"]*-pulse-1"/);
    expect(render({ ...one, depth: { pulse: 1, paused: true } })).not.toContain("-pulse-1");
  });

  test("the value labels take a class", () => {
    const html = render({ valueLabels: { className: "custom-label" } });
    expect(html).toContain("custom-label");
  });
});

describe("BarChart loading", () => {
  test("a loading chart has pulsing bars and a band of light over them", () => {
    const html = render({ loading: true });
    // Bars of seeded heights, seen only through a band of light that crosses them.
    expect(html).not.toContain("animate-pulse");
    expect(html).toContain('data-slot="bar-chart-shimmer"');
    expect(html).toContain("sweep-mask");
    expect(count(html, "<stop ")).toBeGreaterThanOrEqual(17);
    expect(html).toContain('aria-busy="true"');
  });

  test("BarChartLoading is the same with no data, with as many bars as you ask", () => {
    const html = renderToStaticMarkup(
      <MessagesProvider lang="en">
        <BarChartLoading aria-label="Sales" bars={3} height={200} width={300} />
      </MessagesProvider>,
    );
    expect(html).toContain('aria-busy="true"');
    expect(count(html, 'fill-opacity="0.45"')).toBe(3);
    expect(html).toContain("Loading");
  });
});

describe("BarChart source", () => {
  const files = ["registry/okui/components/bar-chart.tsx", "registry/okui/lib/bar-chart-core.ts"];

  test("every file has its license line and no physical direction", () => {
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
      expect(findPhysical(source, file)).toEqual([]);
    }
  });

  test("every color but a series' own comes from a theme token, never a literal", () => {
    // Comments and strings of prose aside, a color written out is a gray, a white, a black or a hue
    // the theme cannot change. The palette lives in chart-core, which this file does not hold.
    const literal =
      /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\(|\b(?:white|black)\b|\b(?:zinc|gray|slate|stone|neutral|red|green|emerald|blue|amber)-\d{2,3}\b/;
    for (const file of files) {
      const code = readFileSync(file, "utf8")
        .split("\n")
        .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
        .map((line) => line.replace(/\/\*.*?\*\//g, "").replace(/\s\/\/ .*$/, ""))
        .filter((line) => literal.test(line.replace(/color-mix\(/g, "mix(")));
      expect({ file, code }).toEqual({ file, code: [] });
    }
  });

  test("the corners, the shadow and the edge of every part come from the theme", () => {
    const source = readFileSync(files[0]!, "utf8");
    expect(source).toContain("rounded-(--ok-radius-surface-lg)");
    // The tooltip card is the shared floating surface of chart-core (see chart-float.test.ts).
    expect(source).toContain("CHART_FLOAT,");
    expect(source).not.toContain("CHART_FLOAT_LOOK");
    expect(source).not.toMatch(/rounded-(?:lg|md|xl|\[)/);
  });

  test("no sentence is written inline: the words come from the messages", () => {
    const source = readFileSync(files[0]!, "utf8");
    expect(source).not.toMatch(/>\s*(No data|Loading|Bar chart)\s*</);
  });

  test("the messages have the same keys in both languages", () => {
    const keys = (messages: Record<string, unknown>) =>
      Object.keys(messages).filter((key) => key.startsWith("barChart"));
    expect(keys(ar).sort()).toEqual(keys(en).sort());
    expect(keys(en).length).toBeGreaterThan(4);
  });
});
