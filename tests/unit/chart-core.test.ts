// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import {
  CHART_PALETTES,
  CHART_PALETTE_NAMES,
  DAY_MS,
  areaPath,
  createFormatters,
  dataTickIndexes,
  detectXKind,
  extentOf,
  groupedBars,
  inlineOffset,
  linearTrend,
  movingBands,
  blendColumns,
  blendDomains,
  projectSeries,
  weekendDays,
  weekendSpans,
  keyMove,
  linePath,
  moveIndex,
  nearestIndex,
  niceDomain,
  resolveColor,
  resolveMargin,
  seriesColor,
  stackSeries,
  tickCount,
  xPositions,
  xRange,
} from "../../registry/okui/lib/chart-core";
import { findPhysical } from "./helpers/physical";

const source = readFileSync("registry/okui/lib/chart-core.ts", "utf8");

// oklch to linear sRGB, and the relative luminance of that, for the contrast checks below.
function oklchToLinearSrgb(l: number, c: number, h: number) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ] as const;
  return { rgb, inGamut: rgb.every((v) => v >= -0.0005 && v <= 1.0005) };
}

function luminance(rgb: readonly [number, number, number]) {
  const [r, g, b] = rgb.map((v) => Math.min(1, Math.max(0, v))) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe("direction", () => {
  test("the margin is in logical sides", () => {
    expect(resolveMargin({ start: 30 })).toEqual({ top: 8, end: 8, bottom: 8, start: 30 });
    expect(Object.keys(resolveMargin()).sort()).toEqual(["bottom", "end", "start", "top"]);
  });

  test("a right-to-left range runs backwards, so the first point is at the start edge, the right one", () => {
    expect(xRange(400, "ltr")).toEqual([0, 400]);
    expect(xRange(400, "rtl")).toEqual([400, 0]);
    const dates = [1, 2, 3].map((day) => new Date(Date.UTC(2026, 0, day)));
    const ltr = xPositions({ kind: "time", values: dates, width: 200, dir: "ltr" }).positions;
    const rtl = xPositions({ kind: "time", values: dates, width: 200, dir: "rtl" }).positions;
    expect(ltr).toEqual([0, 100, 200]);
    expect(rtl).toEqual([200, 100, 0]);
  });

  test("a band axis puts the first category at the start edge in both directions", () => {
    const names = ["a", "b", "c"];
    const ltr = xPositions({ kind: "band", values: names, width: 300, dir: "ltr" }).positions;
    const rtl = xPositions({ kind: "band", values: names, width: 300, dir: "rtl" }).positions;
    expect(ltr[0]!).toBeLessThan(ltr[2]!);
    expect(rtl[0]!).toBeGreaterThan(rtl[2]!);
    expect(ltr[0]! + rtl[0]!).toBeCloseTo(300);
  });

  test("an offset along the inline axis counts from the right in a right-to-left chart", () => {
    expect(inlineOffset(30, 400, "ltr")).toBe(30);
    expect(inlineOffset(30, 400, "rtl")).toBe(370);
  });

  test("the arrow toward the end edge is the next point, so Left in a right-to-left chart", () => {
    expect(keyMove("ArrowRight", "ltr")).toEqual({ to: "step", by: 1 });
    expect(keyMove("ArrowLeft", "ltr")).toEqual({ to: "step", by: -1 });
    expect(keyMove("ArrowLeft", "rtl")).toEqual({ to: "step", by: 1 });
    expect(keyMove("ArrowRight", "rtl")).toEqual({ to: "step", by: -1 });
    expect(keyMove("Home", "rtl")).toEqual({ to: "first" });
    expect(keyMove("End", "ltr")).toEqual({ to: "last" });
    expect(keyMove("a", "ltr")).toBeNull();
  });

  test("moving stays inside the data and a first press lands on an end", () => {
    expect(moveIndex(null, { to: "step", by: 1 }, 5)).toBe(0);
    expect(moveIndex(null, { to: "step", by: -1 }, 5)).toBe(4);
    expect(moveIndex(4, { to: "step", by: 1 }, 5)).toBe(4);
    expect(moveIndex(1, { to: "step", by: -10 }, 5)).toBe(0);
    expect(moveIndex(2, { to: "last" }, 5)).toBe(4);
    expect(moveIndex(2, { to: "first" }, 5)).toBe(0);
  });

  test("the nearest row is found whichever way the positions run", () => {
    expect(nearestIndex([0, 100, 200, 300], 140)).toBe(1);
    expect(nearestIndex([0, 100, 200, 300], 160)).toBe(2);
    expect(nearestIndex([300, 200, 100, 0], 140)).toBe(2);
    expect(nearestIndex([300, 200, 100, 0], 290)).toBe(0);
    expect(nearestIndex([], 5)).toBe(-1);
    expect(nearestIndex([42], 5)).toBe(0);
  });
});

describe("x axis", () => {
  test("the kind of axis follows the first value", () => {
    expect(detectXKind([{ date: new Date() }], "date")).toBe("time");
    expect(detectXKind([{ date: 3 }], "date")).toBe("linear");
    expect(detectXKind([{ date: "Mon" }], "date")).toBe("band");
  });

  test("labels are spread over the rows and keep both ends", () => {
    expect(dataTickIndexes(5, 10)).toEqual([0, 1, 2, 3, 4]);
    expect(dataTickIndexes(31, 4)).toEqual([0, 10, 20, 31 - 1]);
    expect(dataTickIndexes(0, 4)).toEqual([]);
    expect(tickCount(300, 72)).toBe(4);
    expect(tickCount(10, 72)).toBe(2);
  });
});

describe("y domains", () => {
  test("it starts at zero and rounds outward", () => {
    expect(niceDomain([{ low: 120, high: 870 }])).toEqual([0, 1000]);
  });

  test("it follows the data when it is not zero based, and a negative value is kept", () => {
    expect(niceDomain([{ low: 520, high: 870 }], { zeroBased: false })).toEqual([500, 900]);
    expect(niceDomain([{ low: -50, high: 20 }])[0]).toBeLessThanOrEqual(-50);
  });

  test("a flat series still has height, and a fixed end stays where it was put", () => {
    const [low, high] = niceDomain([{ low: 5, high: 5 }], { zeroBased: false });
    expect(high).toBeGreaterThan(low);
    expect(niceDomain([{ low: 0, high: 87 }], { max: 87 })[1]).toBe(87);
    expect(niceDomain([])).toEqual([0, 1]);
  });

  test("an extent skips missing values", () => {
    expect(extentOf([null, 4, null, 9])).toEqual({ low: 4, high: 9 });
    expect(extentOf([null, null])).toBeNull();
  });
});

describe("stacking", () => {
  const columns = { a: [1, 2, null], b: [3, -4, 5] };

  test("positive values pile up and negative ones go below zero", () => {
    const stacked = stackSeries(columns, ["a", "b"]);
    expect(stacked.a).toEqual({ lower: [0, 0, 0], upper: [1, 2, 0] });
    expect(stacked.b!.lower[0]).toBe(1);
    expect(stacked.b!.upper[0]).toBe(4);
    expect(stacked.b!.lower[1]).toBe(-4);
    expect(stacked.b!.upper[1]).toBe(0);
  });

  test("percent scales each row to a whole", () => {
    const stacked = stackSeries({ a: [1, 3], b: [3, 1] }, ["a", "b"], "percent");
    expect(stacked.a!.upper).toEqual([0.25, 0.75]);
    expect(stacked.b!.upper).toEqual([1, 1]);
  });

  test("a group of bars shares its band", () => {
    const { width, offset } = groupedBars(100, 2, 0);
    expect(width).toBe(50);
    expect(offset(1)).toBe(50);
    expect(groupedBars(100, 0).width).toBe(100);
  });
});

describe("paths", () => {
  const points = [
    { x: 0, y: 10 },
    { x: 10, y: null },
    { x: 20, y: 30 },
  ];

  test("a missing value is joined across, or breaks the line", () => {
    expect(linePath(points, "linear")).toBe("M0,10L20,30");
    // Each side of the break is a path of its own, a single point that draws nothing.
    expect(linePath(points, "linear", false)).toBe("M0,10ZM20,30Z");
  });

  test("a curve is a name or a d3 curve", () => {
    const bump = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 0 },
    ];
    expect(linePath(bump, "step")).toBe("M0,0L5,0L5,10L15,10L15,0L20,0");
    expect(linePath(bump, "linear")).toBe("M0,0L10,10L20,0");
    expect(linePath([], "linear")).toBe("");
  });

  test("an area is the shape between two edges", () => {
    const path = areaPath(
      [
        { x: 0, y0: 10, y1: 0 },
        { x: 10, y0: 10, y1: 5 },
      ],
      "linear",
    );
    expect(path.startsWith("M0,0")).toBe(true);
    expect(path.endsWith("Z")).toBe(true);
  });
});

describe("formatters and colors", () => {
  test("numbers are written with Western digits in both languages", () => {
    expect(createFormatters("ar").number(1234.5)).toBe(createFormatters("en").number(1234.5));
    expect(createFormatters("ar").number(12)).toBe("12");
  });

  test("a date is as short as its span allows, in the language, in UTC", () => {
    const date = new Date(Date.UTC(2026, 0, 5, 23, 30));
    const week = 7 * 86_400_000;
    expect(createFormatters("en").tick(date, week)).toBe("Jan 5");
    expect(createFormatters("en").tick(date, 5 * 365 * 86_400_000)).toBe("Jan 2026");
    expect(createFormatters("ar").tick(date, week)).not.toBe("Jan 5");
    expect(createFormatters("en").long(date)).toContain("2026");
  });

  test("a list is joined as the language joins it", () => {
    expect(createFormatters("en").list(["a", "b", "c"])).toBe("a, b, and c");
  });

  test("the default colors are the theme's, and a project can override each one in CSS", () => {
    for (const index of [0, 1, 2, 3, 4]) {
      const color = seriesColor(index);
      expect(color).toBe(`var(--ok-series-${index + 1}, ${CHART_PALETTES.theme[index]})`);
      expect(color).toContain(`var(--chart-${index + 1})`);
      expect(color).toContain("var(--foreground)");
    }
    expect(seriesColor(5)).toBe(seriesColor(0));
    expect(seriesColor(0, "default")).toBe(`var(--ok-series-1, ${CHART_PALETTES.default[0]})`);
    expect(seriesColor(1, "ocean")).toBe(`var(--ok-series-2, ${CHART_PALETTES.ocean[1]})`);
  });

  test("the monochrome palette is the text color and steps of it", () => {
    expect(seriesColor(0, "monochrome")).toBe("var(--ok-series-1, var(--foreground))");
    for (const index of [1, 2, 3, 4]) {
      expect(seriesColor(index, "monochrome")).toContain("var(--foreground)");
      expect(seriesColor(index, "monochrome")).toContain("var(--background)");
    }
  });

  test("every palette has five colors and the colorful ones differ in hue", () => {
    expect(CHART_PALETTE_NAMES).toEqual([
      "theme",
      "default",
      "ocean",
      "sunset",
      "grove",
      "monochrome",
    ]);
    for (const name of CHART_PALETTE_NAMES) {
      expect(CHART_PALETTES[name]).toHaveLength(5);
      expect(new Set(CHART_PALETTES[name]).size).toBe(5);
    }
    const hues = CHART_PALETTES.default.map((color) =>
      Number(color.match(/(\d+(?:\.\d+)?)\)$/)![1]),
    );
    expect(new Set(hues).size).toBe(5);
  });

  test("a series color is its own color, then the chart's colors by place, then the palette", () => {
    expect(resolveColor("#ff0000", 1, "ocean", ["red", "blue"])).toBe("#ff0000");
    expect(resolveColor(undefined, 1, "ocean", ["red", "blue"])).toBe("blue");
    expect(resolveColor(undefined, 2, "ocean", ["red", "blue"])).toBe("red");
    expect(resolveColor(undefined, 0, "ocean", ["chart-3"])).toBe("var(--chart-3)");
    expect(resolveColor(undefined, 0, "ocean", [])).toBe(seriesColor(0, "ocean"));
    expect(resolveColor(undefined, 3, "sunset")).toBe(seriesColor(3, "sunset"));
  });

  test("each colorful color is inside sRGB and reads at 3:1 on a white page and a near-black one", () => {
    const misses: string[] = [];
    for (const name of CHART_PALETTE_NAMES) {
      if (name === "monochrome" || name === "theme") continue;
      for (const color of CHART_PALETTES[name]) {
        const [l, c, h] = color
          .match(/oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/)!
          .slice(1)
          .map(Number) as [number, number, number];
        const { rgb, inGamut } = oklchToLinearSrgb(l, c, h);
        const y = luminance(rgb);
        const onWhite = 1.05 / (y + 0.05);
        const onBlack = (y + 0.05) / (luminance(oklchToLinearSrgb(0.145, 0, 0).rgb) + 0.05);
        if (!inGamut || onWhite < 3 || onBlack < 3) {
          misses.push(
            `${name} ${color}: white ${onWhite.toFixed(2)}, black ${onBlack.toFixed(2)}${inGamut ? "" : ", outside sRGB"}`,
          );
        }
      }
    }
    expect(misses).toEqual([]);
  });

  test("a color is any CSS color or a chart token", () => {
    expect(resolveColor("chart-3", 0)).toBe("var(--chart-3)");
    expect(resolveColor("#ff0000", 0)).toBe("#ff0000");
    expect(resolveColor(undefined, 1)).toBe(seriesColor(1));
    expect(seriesColor(1)).toBe(seriesColor(1, "theme"));
    expect(resolveColor(undefined, 1, "sunset")).toBe(seriesColor(1, "sunset"));
  });
});

describe("overlay helpers", () => {
  test("the trend line goes through points on a line and is null without two", () => {
    const fit = linearTrend([0, 1, 2, 3], [1, 3, 5, 7]);
    expect(fit?.slope).toBeCloseTo(2);
    expect(fit?.intercept).toBeCloseTo(1);
    expect(linearTrend([0], [1])).toBeNull();
    expect(linearTrend([1, 1], [1, 2])).toBeNull();
  });

  test("the trend line skips rows without a value", () => {
    const fit = linearTrend([0, 1, 2], [0, null, 4]);
    expect(fit?.slope).toBeCloseTo(2);
  });

  test("bands start once a full period of values is there and hold the average between the edges", () => {
    const bands = movingBands([1, 2, 3, 4, 5], 3, 2);
    expect(bands.middle.slice(0, 2)).toEqual([null, null]);
    expect(bands.middle[2]).toBeCloseTo(2);
    expect(bands.upper[2]!).toBeGreaterThan(bands.middle[2]!);
    expect(bands.lower[2]!).toBeLessThan(bands.middle[2]!);
    expect(movingBands([1, null, 3, 4], 3).middle).toEqual([null, null, null, null]);
  });

  test("a projection adds rows after the last point and the two lines meet", () => {
    const data = [
      { x: 0, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 4 },
    ];
    const rows = projectSeries(data, { xKey: "x", dataKey: "y", steps: 2 });
    expect(rows).toHaveLength(5);
    expect(rows[2]).toMatchObject({ y: 4, yProjected: 4 });
    expect(rows[3]).toMatchObject({ x: 3, yProjected: 6 });
    expect(rows[4]).toMatchObject({ x: 4, yProjected: 8 });
    expect(projectSeries(data, { xKey: "x", dataKey: "y", steps: 0 })).toBe(data);
  });

  test("a projection by dates adds dates", () => {
    const data = [
      { at: new Date(Date.UTC(2026, 0, 1)), y: 1 },
      { at: new Date(Date.UTC(2026, 0, 2)), y: 2 },
    ];
    const rows = projectSeries(data, { xKey: "at", dataKey: "y", steps: 1, method: "trend" });
    expect(rows[2]!.at).toBeInstanceOf(Date);
    expect((rows[2]!.at as Date).getTime()).toBe(Date.UTC(2026, 0, 3));
  });

  test("the weekend is Friday and Saturday in Arabic locales that say so, else read from the browser", () => {
    for (const tag of ["en", "ar"]) {
      const days = weekendDays(tag);
      expect(days.length).toBeGreaterThan(0);
      for (const day of days) expect(day).toBeGreaterThanOrEqual(0);
      for (const day of days) expect(day).toBeLessThan(7);
    }
  });

  test("weekend spans join days that follow each other", () => {
    const day = 86_400_000;
    const monday = Date.UTC(2026, 0, 5);
    const spans = weekendSpans(monday, monday + 14 * day, [6, 0]);
    expect(spans).toHaveLength(2);
    expect(spans[0]![1] - spans[0]![0]).toBe(2 * day);
    expect(new Date(spans[0]![0]).getUTCDay()).toBe(6);
  });
});

describe("chart-core source", () => {
  test("uses no physical class or property, no motion library and no English strings of its own", () => {
    expect(findPhysical(source, "chart-core.ts")).toEqual([]);
    expect(source).not.toMatch(/from\s+["']motion/);
    expect(source).not.toMatch(/toLocaleString|new Intl\.\w+\(\s*["']en/);
  });
});

describe("blending two sets of data", () => {
  test("values run from the old to the new, and the ends are the two sets", () => {
    const from = { a: [0, 10, 20] };
    const to = { a: [10, 20, 40] };
    expect(blendColumns(from, to, 0).a).toEqual([0, 10, 20]);
    expect(blendColumns(from, to, 1).a).toEqual([10, 20, 40]);
    expect(blendColumns(from, to, 0.5).a).toEqual([5, 15, 30]);
  });

  test("a set of another length is taken to the new count by place", () => {
    const from = { a: [0, 100] };
    const to = { a: [0, 0, 0, 0, 0] };
    expect(blendColumns(from, to, 0).a).toEqual([0, 25, 50, 75, 100]);
    expect(blendColumns({ a: [10, 20, 30, 40, 50] }, { a: [0, 0] }, 0).a).toEqual([10, 50]);
  });

  test("a row with no value keeps none, and a new series has nothing to blend from", () => {
    expect(blendColumns({ a: [1, 2] }, { a: [null, 4] }, 0.5).a).toEqual([null, 3]);
    expect(blendColumns({ a: [1, 2] }, { a: [3, null] }, 0).a).toEqual([1, null]);
    expect(blendColumns({}, { b: [5, 6] }, 0.3).b).toEqual([5, 6]);
    expect(blendColumns({ a: [null, null] }, { a: [3, 4] }, 0.5).a).toEqual([3, 4]);
  });

  test("a y domain is blended end by end", () => {
    const from = { start: [0, 100] as [number, number] };
    const to = { start: [0, 10] as [number, number], end: [5, 6] as [number, number] };
    expect(blendDomains(from, to, 0.5)).toEqual({ start: [0, 55], end: [5, 6] });
    expect(blendDomains(from, to, 1).start).toEqual([0, 10]);
  });
});

describe("projectSeries scenarios", () => {
  const data = [
    { x: 0, y: 10 },
    { x: 1, y: 20 },
    { x: 2, y: 30 },
  ];

  test("a target is reached at the last step along a straight line", () => {
    const rows = projectSeries(data, {
      xKey: "x",
      dataKey: "y",
      steps: 4,
      target: 70,
      key: "high",
    });
    expect(rows).toHaveLength(7);
    expect(rows[2]).toMatchObject({ y: 30, high: 30 });
    expect(rows.slice(3).map((row) => row.high)).toEqual([40, 50, 60, 70]);
    expect(rows[6]!.x).toBe(6);
  });

  test("points give each step by hand, and their count is the count of steps", () => {
    const rows = projectSeries(data, { xKey: "x", dataKey: "y", points: [31, 29], key: "low" });
    expect(rows.slice(3).map((row) => row.low)).toEqual([31, 29]);
  });

  test("a second scenario fills the rows of the first instead of adding more", () => {
    const first = projectSeries(data, {
      xKey: "x",
      dataKey: "y",
      steps: 3,
      target: 60,
      key: "high",
    });
    const both = projectSeries(first, { xKey: "x", dataKey: "y", steps: 3, target: 0, key: "low" });
    expect(both).toHaveLength(first.length);
    expect(both.slice(3).map((row) => [row.high, row.low])).toEqual([
      [40, 20],
      [50, 10],
      [60, 0],
    ]);
    expect(both[2]).toMatchObject({ high: 30, low: 30 });
  });
});

describe("chart text is the same on the server and in the browser", () => {
  test("an Arabic date has no comma between the month and the year, whichever rules run", () => {
    const formatters = createFormatters("ar");
    const date = new Date(Date.UTC(2026, 0, 1));
    expect(formatters.long(date)).not.toMatch(/\p{L}، \p{Nd}{4}/u);
    expect(formatters.long(date)).toContain("2026");
    // The comma before a time stays.
    expect(formatters.long(new Date(Date.UTC(2026, 0, 1, 15)))).toContain("2026");
    expect(formatters.tick(date, 3 * 365 * DAY_MS)).not.toMatch(/\p{L}، \p{Nd}{4}/u);
  });

  test("no chart puts sr-only on a table itself, which keeps the table as wide as its cells", () => {
    const components = new URL("../../registry/okui/components/", import.meta.url);
    for (const file of new Bun.Glob("*chart*.tsx").scanSync(components.pathname)) {
      const source = readFileSync(new URL(file, components), "utf8");
      expect({ file, bare: /<table[^>]*\bsr-only\b/.test(source) }).toEqual({ file, bare: false });
    }
  });
});
