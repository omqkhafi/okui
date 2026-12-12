// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  HeatmapCells,
  HeatmapChart,
  type HeatmapChartProps,
  HeatmapXAxis,
} from "../../registry/okui/components/heatmap-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { heatColor, heatLevel } from "../../registry/okui/lib/heat";
import {
  buildHeatmapDayColumns,
  buildHeatmapRowOpacity,
  generateHeatmapSkeletonFromTarget,
  getHeatmapContributionLevel,
  getHeatmapDayLabels,
  getHeatmapLevel,
  getHeatmapShade,
  type HeatmapColumn,
  heatmapLocaleWeekStart,
  heatmapWaveDelayMs,
  isHeatmapCalendar,
  regroupHeatmapWeeks,
  resolveHeatmapWaveTiming,
  rotateHeatmapColumnBins,
  stepHeatmapCell,
} from "../../registry/okui/lib/heatmap-chart-core";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

/** Weeks of seven days from Sunday 4 January 2026, each day counting its place in the week. */
const weeks = (count: number): HeatmapColumn[] =>
  Array.from({ length: count }, (_, week) => ({
    bin: week,
    bins: Array.from({ length: 7 }, (_, day) => ({
      bin: day,
      count: day % 5,
      date: new Date(2026, 0, 4 + week * 7 + day),
    })),
  }));

const render = (props: Partial<HeatmapChartProps> = {}, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <HeatmapChart
        {...({ data: weeks(2), "aria-label": "Commits", ...props } as HeatmapChartProps)}
      >
        <HeatmapCells />
        <HeatmapXAxis />
      </HeatmapChart>
    </MessagesProvider>,
  );

describe("Heatmap chart core", () => {
  test("a count has one of five levels", () => {
    expect([-1, 0, 1, 2, 3, 4, 90].map(getHeatmapContributionLevel)).toEqual([0, 0, 1, 2, 3, 4, 4]);
  });

  test("a week starts where the language starts it", () => {
    expect(heatmapLocaleWeekStart("en-US")).toBe(0);
    expect(heatmapLocaleWeekStart("en-GB")).toBe(1);
    expect(heatmapLocaleWeekStart("ar-EG")).toBe(6);
  });

  test("an explicit week start rotates the rows of each column", () => {
    const [first] = rotateHeatmapColumnBins(weeks(1), 1);
    expect(first!.bins.map((bin) => bin.date.getDay())).toEqual([1, 2, 3, 4, 5, 6, 0]);
  });

  test("a calendar is regrouped into real weeks, with ghosts for the days it does not have", () => {
    const data = weeks(2);
    expect(isHeatmapCalendar(data)).toBe(true);
    const regrouped = regroupHeatmapWeeks(data, 1);
    expect(regrouped).toHaveLength(3);
    for (const column of regrouped) {
      expect(column.bins.map((bin) => bin.date.getDay())).toEqual([1, 2, 3, 4, 5, 6, 0]);
    }
    const real = regrouped.flatMap((column) => column.bins).filter((bin) => !bin.ghost);
    expect(real).toHaveLength(14);
    expect(real.map((bin) => bin.date.getDate())).toEqual(
      data.flatMap((column) => column.bins).map((bin) => bin.date.getDate()),
    );
  });

  test("columns that are not a calendar are rotated, not regrouped", () => {
    const data = weeks(2);
    data[1]!.bins[0]!.date = new Date(2030, 0, 1);
    expect(isHeatmapCalendar(data)).toBe(false);
    expect(regroupHeatmapWeeks(data, 1)).toHaveLength(2);
  });

  test("the weekday names follow the week start and the language", () => {
    expect(getHeatmapDayLabels("en-US", 1)[0]).toBe("Mon");
    const arabic = getHeatmapDayLabels("ar", 0);
    expect(arabic).toHaveLength(7);
    // ICU versions differ on the article in the short name: "أحد" on some platforms, "الأحد" on others.
    expect(arabic[0]).toContain("أحد");
    // The shortest names are not the first letter of the article they all share.
    expect(new Set(getHeatmapDayLabels("ar", 0, "initial")).size).toBeGreaterThan(3);
  });

  test("rows are faded by number or by rule", () => {
    expect(buildHeatmapRowOpacity([5, 6])).toEqual([1, 1, 1, 1, 1, 0.35, 0.35]);
    expect(buildHeatmapRowOpacity((row) => row < 2, 0.5)).toEqual([0.5, 0.5, 1, 1, 1, 1, 1]);
  });

  test("the arrows step a day or a week and stop at the edge", () => {
    const drawn = () => true;
    expect(stepHeatmapCell({ column: 0, row: 0 }, "down", 3, 7, drawn)).toEqual({
      column: 0,
      row: 1,
    });
    expect(stepHeatmapCell({ column: 0, row: 0 }, "next", 3, 7, drawn)).toEqual({
      column: 1,
      row: 0,
    });
    expect(stepHeatmapCell({ column: 0, row: 0 }, "previous", 3, 7, drawn)).toEqual({
      column: 0,
      row: 0,
    });
    expect(stepHeatmapCell({ column: 2, row: 6 }, "next", 3, 7, drawn)).toEqual({
      column: 2,
      row: 6,
    });
  });

  test("the wave reaches a later column later", () => {
    const timing = resolveHeatmapWaveTiming({
      animationDurationMs: 1100,
      enterTransition: undefined,
      enterStaggerScale: 1,
      columnCount: 10,
      rowCount: 7,
    });
    expect(heatmapWaveDelayMs(9, 0, timing)).toBeGreaterThan(heatmapWaveDelayMs(1, 0, timing));
  });

  test("the loading placeholder has the shape of the data it stands for", () => {
    const skeleton = generateHeatmapSkeletonFromTarget(weeks(3));
    expect(skeleton).toHaveLength(3);
    expect(skeleton[0]!.bins).toHaveLength(7);
  });
});

describe("HeatmapChart markup", () => {
  test("it has a summary, a hint and a table of every day, for a reader who cannot see the drawing", () => {
    const html = render();
    expect(html).toContain('data-slot="heatmap-chart"');
    expect(html).toContain(en.heatmapChartSummary(14, en.heatmapChartContributions("22", 22)));
    expect(html).toContain(en.heatmapChartHint);
    expect(html).toContain("<caption>");
    expect(html).toContain('<th scope="col">Date</th>');
    expect(html).toContain("January 4th 2026");
    expect(html.match(/<th scope="row">/g)).toHaveLength(14);
  });

  test("the language of the page sets the words", () => {
    const html = render({}, "ar");
    expect(html).toContain(ar.heatmapChartDateColumn);
    expect(html).not.toContain(en.heatmapChartHint);
  });

  test("while loading there is no table, and the loading word is read", () => {
    const html = render({ status: "loading" });
    expect(html).not.toContain("<caption>");
    expect(html).toContain(en.heatmapLoading);
  });
});

/** A few days of 2026: the calendar a day list draws. */
const DAYS = { "2026-01-01": 2, "2026-01-02": 8, "2026-03-15": 5 };

/** A whole calendar: a day list and no children. */
const calendar = (props: Partial<HeatmapChartProps> = {}, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <HeatmapChart
        {...({
          data: DAYS,
          year: 2026,
          weekStartsOn: 0,
          "aria-label": "Activity",
          ...props,
        } as HeatmapChartProps)}
      />
    </MessagesProvider>,
  );

const tableRows = (html: string) => html.match(/<th scope="row">/g)?.length ?? 0;
const swatches = (html: string) => html.match(/data-level="\d"/g)?.length ?? 0;

describe("Heatmap chart day lists", () => {
  const bins = (options: Partial<Parameters<typeof buildHeatmapDayColumns>[0]> = {}) =>
    buildHeatmapDayColumns({ data: DAYS, year: 2026, weekStartsOn: 0, ...options });
  const drawn = (columns: HeatmapColumn[]) =>
    columns.flatMap((column) => column.bins).filter((bin) => !bin.ghost);

  test("a year is every day of it, and a day with no value is missing", () => {
    const days = drawn(bins().columns);
    expect(days).toHaveLength(365);
    expect(days.filter((bin) => !bin.missing).map((bin) => bin.count)).toEqual([2, 8, 5]);
    expect(days[2]).toMatchObject({ count: 0, missing: true });
  });

  test("a range of from and to wins over the year, and without either it spans the data", () => {
    expect(drawn(bins({ from: "2026-02-01", to: "2026-02-10" }).columns)).toHaveLength(10);
    expect(drawn(bins({ year: undefined }).columns)).toHaveLength(74);
    expect(bins({ year: undefined, data: {} }).columns).toHaveLength(0);
    const list = [{ date: "2026-05-02", value: 1 }];
    expect(drawn(bins({ year: undefined, data: list }).columns)).toHaveLength(1);
  });

  test("a range stops at ten years", () => {
    expect(drawn(bins({ from: "2000-01-01", to: "2030-01-01" }).columns)).toHaveLength(3660);
  });

  test("Jan 1, 2026 is a Thursday: the fifth row of a Sunday week, the fourth of a Monday one", () => {
    const row = (weekStartsOn: 0 | 1) => drawn(bins({ weekStartsOn }).columns)[0]!.bin;
    expect(row(0)).toBe(4);
    expect(row(1)).toBe(3);
  });

  test("split by month or quarter, a block holds only its own days", () => {
    expect(bins().groups).toHaveLength(0);
    expect(bins({ split: "month" }).groups).toHaveLength(12);
    const { columns, groups } = bins({ split: "quarter" });
    expect(groups.map((group) => group.quarter)).toEqual([1, 2, 3, 4]);
    for (const column of columns) {
      const quarters = column.bins
        .filter((bin) => !bin.ghost)
        .map((bin) => Math.floor(bin.date.getMonth() / 3));
      expect(new Set(quarters).size).toBe(1);
    }
    expect(drawn(columns)).toHaveLength(365);
  });

  test("a value is its share of the largest, and zero takes the empty level", () => {
    expect([0, 2, 5, 8].map((value) => getHeatmapLevel(value, 5, 8))).toEqual([0, 1, 3, 4]);
    expect(getHeatmapShade(0, 5)).toBe(0);
    expect(getHeatmapShade(4, 5)).toBe(1);
  });
});

describe("Heatmap chart as a whole calendar", () => {
  test("it has a row of the table for each day, read by its date and value", () => {
    const html = calendar();
    expect(tableRows(html)).toBe(365);
    expect(html).toContain("January 2nd 2026");
    expect(html).toContain("<td>8</td>");
    expect(html).toContain(`<td>${en.heatmapNoData}</td>`);
    expect(html).toContain(`<th scope="col">${en.heatmapChartValueColumn}</th>`);
    expect(html).toContain(en.heatmapChartSummary(365, "15"));
    expect(tableRows(calendar({ from: "2026-02-01", to: "2026-02-10" }))).toBe(10);
  });

  test("format writes the values", () => {
    const html = calendar({ format: (value) => `${value} km` });
    expect(html).toContain("<td>8 km</td>");
    expect(html).toContain(en.heatmapChartSummary(365, "15 km"));
  });

  test("the key is a row of the shades, a gradient, or off, and its words can be renamed", () => {
    expect(calendar()).toContain(en.heatmapLess);
    expect(swatches(calendar())).toBe(5);
    expect(calendar({ legend: "gradient" })).toContain("heatmap-chart-legend-gradient");
    expect(calendar({ legend: false })).not.toContain("heatmap-chart-legend");
    const renamed = calendar({ legendLabels: ["Faster", "Slower"] });
    expect(renamed).toContain("Faster");
    expect(renamed).toContain("Slower");
    expect(renamed).not.toContain(en.heatmapMore);
  });

  test("the shades are the chart scale, a tone of the theme, or your own colors", () => {
    expect(calendar()).toContain("var(--chart-scale-05)");
    expect(calendar({ tone: "accent" })).toContain("var(--ring)");
    expect(calendar({ tone: "info" })).toContain("var(--info)");
    const own = calendar({ colors: ["#111111", "#222222", "#333333"] });
    expect(own).toContain("#333333");
    expect(own).not.toContain("var(--chart-scale-05)");
    expect(swatches(own)).toBe(4);
    expect(swatches(calendar({ levels: 7 }))).toBe(7);
  });

  test("a diverging calendar is teal above zero, and has no key unless it is asked for", () => {
    expect(calendar({ scale: "diverging" })).not.toContain(en.heatmapMore);
    expect(calendar({ scale: "diverging", legend: "steps" })).toContain(" 190)");
    expect(calendar({ scale: "diverging", tone: "success", legend: "steps" })).toContain(
      "var(--success)",
    );
  });

  test("the key's corners follow the shape of the days", () => {
    expect(calendar({ shape: "rounded" })).toContain("--ok-radius-check");
    expect(calendar({ shape: "square" })).not.toContain("--ok-radius-check");
    expect(calendar({ shape: "circle" })).not.toContain("--ok-radius-check");
  });

  test("a pattern marks the shades in the key too: dots, stripes, a dither or one for each", () => {
    const patterns = (html: string) => html.match(/<pattern /g)?.length ?? 0;
    expect(patterns(calendar())).toBe(0);
    expect(patterns(calendar({ pattern: "dots" }))).toBe(4);
    expect(patterns(calendar({ pattern: "stripes" }))).toBe(4);
    expect(patterns(calendar({ pattern: "dither" }))).toBe(4);
    expect(patterns(calendar({ pattern: ["none", "none", "stripes", "none"] }))).toBe(1);
  });

  test("while loading there is no key and no table, and the loading word can be changed", () => {
    const html = calendar({ status: "loading" });
    expect(html).not.toContain("<caption>");
    expect(html).not.toContain(en.heatmapMore);
    expect(html).toContain(en.heatmapLoading);
  });
});

describe("heat ramp", () => {
  test("a bigger value is further along the ramp, and zero is nearly the background", () => {
    expect(heatLevel(0, 10)).toBeLessThan(0.1);
    expect(heatLevel(2, 10)).toBeLessThan(heatLevel(8, 10));
    expect(heatLevel(100, 10)).toBeLessThanOrEqual(1);
  });

  test("a color starts from the page's background, and neutral has no hue", () => {
    expect(heatColor(0.5, "success")).toContain("var(--background)");
    expect(heatColor(0.5, "success")).toContain("var(--success)");
    expect(heatColor(0.5, "neutral")).toContain("from var(--background)");
    expect(heatColor(0.5, "neutral")).toContain(" 0 0)");
  });

  test("the accent tone mixes the ring color of the theme into the background, and stops short", () => {
    expect(heatColor(1, "accent")).toContain(
      "color-mix(in oklab, var(--background), var(--ring) 80.0%)",
    );
    expect(heatColor(0, "accent")).toContain("var(--ring) 0.0%");
    expect(heatColor(0.5, "accent", 1.35)).toContain("var(--foreground)");
  });
});

describe("Heatmap chart strings", () => {
  test("the count takes the form of its number", () => {
    expect(en.heatmapChartContributions("1", 1)).toBe("1 contribution");
    expect(en.heatmapChartContributions("2", 2)).toBe("2 contributions");
    expect(ar.heatmapChartContributions("0", 0)).toBe("لا مساهمات");
    expect(ar.heatmapChartContributions("1", 1)).toBe("مساهمة واحدة");
    expect(ar.heatmapChartContributions("2", 2)).toBe("مساهمتان");
    expect(ar.heatmapChartContributions("5", 5)).toBe("5 مساهمات");
    expect(ar.heatmapChartContributions("12", 12)).toBe("12 مساهمة");
  });

  test("an English date writes the day as an ordinal", () => {
    expect([1, 2, 3, 4, 11, 21].map((day) => en.heatmapChartDate("May", day, 2026))).toEqual(
      ["1st", "2nd", "3rd", "4th", "11th", "21st"].map((day) => `May ${day} 2026`),
    );
  });
});

describe("Heatmap chart source", () => {
  const files = [
    "registry/okui/components/heatmap-chart.tsx",
    "registry/okui/components/heatmap-chart-context.tsx",
    "registry/okui/components/heatmap-chart-days.tsx",
    "registry/okui/components/heatmap-chart-tooltip.tsx",
    "registry/okui/components/heatmap-chart-legend.tsx",
    "registry/okui/lib/heatmap-chart-core.ts",
    "registry/okui/lib/heat.ts",
  ];

  test("every file has its license line and no physical direction", () => {
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
      expect(findPhysical(source, file)).toEqual([]);
    }
  });
});
