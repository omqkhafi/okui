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
import {
  buildHeatmapRowOpacity,
  generateHeatmapSkeletonFromTarget,
  getHeatmapContributionLevel,
  getHeatmapDayLabels,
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
    expect(arabic[0]).toBe("أحد");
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
    "registry/okui/components/heatmap-chart-tooltip.tsx",
    "registry/okui/components/heatmap-chart-legend.tsx",
    "registry/okui/lib/heatmap-chart-core.ts",
  ];

  test("every file has its license line and no physical direction", () => {
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
      expect(findPhysical(source, file)).toEqual([]);
    }
  });
});
