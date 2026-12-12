// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  bandIndexAt,
  bandLayout,
  barSpan,
  boxPlotData,
  boxPlotStats,
  categoryOfPoint,
  dateOf,
  decimalsOf,
  depthFaces,
  depthLimit,
  depthOf,
  fixedBarWidth,
  groupSlot,
  labelCountAt,
  lollipopStem,
  mixPair,
  mixRows,
  placePoint,
  placeRect,
  quantileSorted,
  roundedEndPath,
  rowOfCategory,
  rowSignature,
  squareColumn,
  stackOffsets,
  stackSegmentPosition,
  stepIndex,
  valueEdge,
  valueExtent,
  valueLabelLayout,
  waterfallData,
  weekendRows,
  whiskerSegments,
} from "../../registry/okui/lib/bar-chart-core";

// A value axis of 100 pixels for 0 to 10, growing upward like a vertical chart.
const up = (value: number) => 100 - value * 10;
// The same axis in a horizontal chart, growing from the start edge.
const along = (value: number) => value * 10;

describe("value axis", () => {
  test("extent of plain keys and of stacks", () => {
    const rows = [
      { a: 3, b: -2 },
      { a: 5, b: 4 },
    ];
    expect(valueExtent(rows, ["a", "b"], false)).toEqual({ low: -2, high: 5 });
    expect(valueExtent(rows, ["a", "b"], true)).toEqual({ low: -2, high: 9 });
    expect(valueExtent([], ["a"], false)).toEqual({ low: 0, high: 0 });
    expect(valueExtent([{ a: "x" }], ["a"], false)).toEqual({ low: 0, high: 0 });
  });

  test("diverging stack offsets", () => {
    const [row] = stackOffsets([{ a: 2, b: -1, c: 3, d: -4 }], ["a", "b", "c", "d"]);
    expect([...row!.entries()]).toEqual([
      ["a", 0],
      ["b", 0],
      ["c", 2],
      ["d", -1],
    ]);
  });

  test("segment position counts its own side", () => {
    const row = { a: 2, b: -1, c: 3, d: -4 };
    const keys = ["a", "b", "c", "d"];
    expect(stackSegmentPosition(row, keys, "a")).toEqual({ index: 0, isLast: false });
    expect(stackSegmentPosition(row, keys, "c")).toEqual({ index: 1, isLast: true });
    expect(stackSegmentPosition(row, keys, "b")).toEqual({ index: 0, isLast: false });
    expect(stackSegmentPosition(row, keys, "d")).toEqual({ index: 1, isLast: true });
    expect(stackSegmentPosition({ a: 1 }, ["a", "x"], "a")).toEqual({ index: 0, isLast: true });
  });
});

describe("bands", () => {
  test("matches the d3 band layout", () => {
    // d3.scaleBand().domain(4 items).range([0, 100]).padding(0.2): step 100 / 4.2, start 0.2 * step.
    const bands = bandLayout(4, 100, 0.2);
    expect(bands.step).toBeCloseTo(100 / 4.2);
    expect(bands.size).toBeCloseTo((100 / 4.2) * 0.8);
    expect(bands.at(0)).toBeCloseTo((100 / 4.2) * 0.2);
    expect(bands.at(3) + bands.size + bands.at(0)).toBeCloseTo(100);
  });

  test("no padding fills the axis", () => {
    const bands = bandLayout(5, 100, 0);
    expect(bands.size).toBe(20);
    expect(bands.at(4)).toBe(80);
  });

  test("finds the band under a position", () => {
    const bands = bandLayout(4, 100, 0.2);
    expect(bandIndexAt(-50, bands, 4)).toBe(0);
    expect(bandIndexAt(500, bands, 4)).toBe(3);
    expect(bandIndexAt(bands.at(2) + bands.size / 2, bands, 4)).toBe(2);
    expect(bandIndexAt(10, bands, 0)).toBe(-1);
  });

  test("group slots share a band with a gap", () => {
    expect(groupSlot(100, 1, 0, 4)).toEqual({ offset: 0, size: 100 });
    expect(groupSlot(100, 2, 1, 4)).toEqual({ offset: 52, size: 48 });
    expect(groupSlot(100, 3, 2, 10)).toEqual({ offset: 2 * (80 / 3 + 10), size: 80 / 3 });
  });

  test("a fixed width is centered and capped", () => {
    expect(fixedBarWidth(40, undefined)).toEqual({ offset: 0, size: 40 });
    expect(fixedBarWidth(40, 10)).toEqual({ offset: 15, size: 10 });
    expect(fixedBarWidth(40, 90)).toEqual({ offset: 0, size: 40 });
  });
});

describe("spans", () => {
  test("a bar grows from zero, up or down", () => {
    expect(barSpan({ pos: up, value: 4, stacked: false, stackGap: 0 })).toEqual({
      from: 100,
      to: 60,
    });
    expect(barSpan({ pos: up, value: -3, stacked: false, stackGap: 0 })).toEqual({
      from: 100,
      to: 130,
    });
  });

  test("a range bar floats between its base and its value", () => {
    expect(barSpan({ pos: up, value: 8, base: 3, stacked: false, stackGap: 0 })).toEqual({
      from: 70,
      to: 20,
    });
  });

  test("a minimum length lifts a short bar but not a negative or a range one", () => {
    expect(barSpan({ pos: up, value: 0, stacked: false, stackGap: 0, minLength: 6 })).toEqual({
      from: 100,
      to: 94,
    });
    expect(barSpan({ pos: along, value: 0, stacked: false, stackGap: 0, minLength: 6 })).toEqual({
      from: 0,
      to: 6,
    });
    expect(
      barSpan({ pos: up, value: -0.1, stacked: false, stackGap: 0, minLength: 6 }).to,
    ).toBeCloseTo(101);
    expect(
      barSpan({ pos: up, value: 3, base: 3, stacked: false, stackGap: 0, minLength: 6 }),
    ).toEqual({ from: 70, to: 70 });
  });

  test("stacked segments share the gap and keep the stack inside its total", () => {
    const first = barSpan({
      pos: up,
      value: 2,
      offset: 0,
      stacked: true,
      stackGap: 4,
      segment: { index: 0, isLast: false },
    });
    const second = barSpan({
      pos: up,
      value: 3,
      offset: 2,
      stacked: true,
      stackGap: 4,
      segment: { index: 1, isLast: true },
    });
    expect(first).toEqual({ from: 100, to: 82 });
    expect(second).toEqual({ from: 78, to: 50 });
    // The space between the two is the whole gap, and the stack does not pass its total at 50.
    expect(first.to - second.from).toBe(4);
  });

  test("negative segments stack down and a tiny one does not turn over", () => {
    const span = barSpan({
      pos: up,
      value: -1,
      offset: -2,
      stacked: true,
      stackGap: 40,
      segment: { index: 1, isLast: true },
    });
    expect(span.from).toBe(span.to);
  });
});

describe("screen coordinates", () => {
  const vertical = { orientation: "vertical", rtl: false, width: 200, height: 100 } as const;
  const horizontal = { orientation: "horizontal", rtl: false, width: 200, height: 100 } as const;

  test("a vertical bar runs from the start edge", () => {
    expect(placeRect(vertical, { offset: 10, size: 30 }, { from: 100, to: 60 })).toEqual({
      x: 10,
      y: 60,
      width: 30,
      height: 40,
    });
    expect(
      placeRect({ ...vertical, rtl: true }, { offset: 10, size: 30 }, { from: 100, to: 60 }),
    ).toEqual({
      x: 160,
      y: 60,
      width: 30,
      height: 40,
    });
  });

  test("a horizontal bar grows toward the end edge, mirrored in right to left", () => {
    expect(placeRect(horizontal, { offset: 20, size: 10 }, { from: 0, to: 50 })).toEqual({
      x: 0,
      y: 20,
      width: 50,
      height: 10,
    });
    expect(
      placeRect({ ...horizontal, rtl: true }, { offset: 20, size: 10 }, { from: 0, to: 50 }),
    ).toEqual({
      x: 150,
      y: 20,
      width: 50,
      height: 10,
    });
    // A negative bar goes the other way from the zero line.
    expect(placeRect(horizontal, { offset: 0, size: 10 }, { from: 80, to: 30 })).toEqual({
      x: 30,
      y: 0,
      width: 50,
      height: 10,
    });
  });

  test("points and positions mirror each other", () => {
    for (const input of [
      vertical,
      horizontal,
      { ...vertical, rtl: true },
      { ...horizontal, rtl: true },
    ]) {
      const point = placePoint(input, 37, 12);
      expect(categoryOfPoint(input, point.x, point.y)).toBe(37);
    }
  });
});

describe("the value edge and rounded ends", () => {
  test("which edge holds the value, in either direction", () => {
    expect(valueEdge("vertical", false, { from: 100, to: 40 })).toBe("min");
    expect(valueEdge("vertical", true, { from: 100, to: 40 })).toBe("min");
    expect(valueEdge("vertical", false, { from: 100, to: 130 })).toBe("max");
    expect(valueEdge("horizontal", false, { from: 0, to: 50 })).toBe("max");
    expect(valueEdge("horizontal", true, { from: 0, to: 50 })).toBe("min");
    expect(valueEdge("horizontal", true, { from: 80, to: 30 })).toBe("max");
  });

  test("a square end is a plain box and a radius is held to the bar", () => {
    const rect = { x: 0, y: 0, width: 10, height: 40 };
    expect(roundedEndPath(rect, 0, "vertical", "min")).toBe("M0 0h10v40h-10Z");
    expect(roundedEndPath(rect, 99, "vertical", "min")).toContain("A5 5");
    expect(roundedEndPath({ ...rect, height: 3 }, 99, "vertical", "min")).toContain("A3 3");
    expect(roundedEndPath(rect, 4, "vertical", "min")).toBe(
      "M0 40V4A4 4 0 0 1 4 0H6A4 4 0 0 1 10 4V40Z",
    );
    expect(roundedEndPath(rect, 4, "vertical", "max")).toBe(
      "M0 0V36A4 4 0 0 0 4 40H6A4 4 0 0 0 10 36V0Z",
    );
    expect(roundedEndPath({ x: 0, y: 0, width: 40, height: 10 }, 4, "horizontal", "max")).toBe(
      "M0 0H36A4 4 0 0 1 40 4V6A4 4 0 0 1 36 10H0Z",
    );
  });
});

describe("keys", () => {
  test("vertical bars move with the horizontal arrows, swapped in right to left", () => {
    expect(stepIndex("ArrowRight", 1, 5, "vertical", false)).toBe(2);
    expect(stepIndex("ArrowLeft", 1, 5, "vertical", false)).toBe(0);
    expect(stepIndex("ArrowRight", 1, 5, "vertical", true)).toBe(0);
    expect(stepIndex("ArrowLeft", 1, 5, "vertical", true)).toBe(2);
    expect(stepIndex("ArrowDown", 1, 5, "vertical", false)).toBeNull();
  });

  test("horizontal bars move with the vertical arrows whatever the direction", () => {
    expect(stepIndex("ArrowDown", 1, 5, "horizontal", false)).toBe(2);
    expect(stepIndex("ArrowUp", 1, 5, "horizontal", true)).toBe(0);
    expect(stepIndex("ArrowRight", 1, 5, "horizontal", false)).toBeNull();
  });

  test("a first arrow lands on the end it points to", () => {
    expect(stepIndex("ArrowRight", null, 5, "vertical", false)).toBe(0);
    expect(stepIndex("ArrowLeft", null, 5, "vertical", false)).toBe(4);
    expect(stepIndex("ArrowLeft", null, 5, "vertical", true)).toBe(0);
    expect(stepIndex("ArrowUp", null, 5, "horizontal", false)).toBe(4);
  });

  test("Home, End and the ends of the row", () => {
    expect(stepIndex("Home", 3, 5, "vertical", false)).toBe(0);
    expect(stepIndex("End", 1, 5, "vertical", false)).toBe(4);
    expect(stepIndex("ArrowRight", 4, 5, "vertical", false)).toBe(4);
    expect(stepIndex("ArrowLeft", 0, 5, "vertical", false)).toBe(0);
    expect(stepIndex("Home", 0, 0, "vertical", false)).toBeNull();
  });
});

describe("value labels", () => {
  const rect = { x: 0, y: 0, width: 40, height: 100 };
  const base = {
    orientation: "vertical",
    labelOrientation: "auto",
    position: "center",
    valueAt: "min",
  } as const;

  test("auto writes flat when it fits and turns when it only fits turned", () => {
    expect(valueLabelLayout({ ...base, rect, textWidth: 20 })).toMatchObject({
      fits: true,
      rotated: false,
    });
    expect(valueLabelLayout({ ...base, rect, textWidth: 60 })).toMatchObject({
      fits: true,
      rotated: true,
    });
    expect(valueLabelLayout({ ...base, rect, textWidth: 200 }).fits).toBe(false);
  });

  test("a required orientation hides what does not fit it", () => {
    expect(
      valueLabelLayout({ ...base, rect, textWidth: 60, labelOrientation: "horizontal" }).fits,
    ).toBe(false);
    expect(
      valueLabelLayout({ ...base, rect, textWidth: 20, labelOrientation: "vertical" }).rotated,
    ).toBe(true);
  });

  test("end sits by the value and start by the base", () => {
    const end = valueLabelLayout({ ...base, rect, textWidth: 20, position: "end" });
    const start = valueLabelLayout({ ...base, rect, textWidth: 20, position: "start" });
    expect(end.y).toBeLessThan(start.y);
    const mirrored = valueLabelLayout({
      ...base,
      rect,
      textWidth: 20,
      position: "end",
      valueAt: "max",
    });
    expect(mirrored.y).toBeGreaterThan(50);
    const wide = { x: 0, y: 0, width: 100, height: 20 };
    const flat = { ...base, rect: wide, orientation: "horizontal", textWidth: 20 } as const;
    expect(valueLabelLayout({ ...flat, position: "end", valueAt: "max" }).x).toBeGreaterThan(50);
    expect(valueLabelLayout({ ...flat, position: "end", valueAt: "min" }).x).toBeLessThan(50);
  });
});

describe("squares", () => {
  test("a bar is cut into whole squares", () => {
    const column = squareColumn({ length: 50, size: 10, gap: 2 });
    expect(column.count).toBe(4);
    expect(column.offsets).toEqual([0, 12, 24, 36]);
    expect(column.length).toBe(4 * 10 + 3 * 2);
  });

  test("fit shares the gap so the column is as long as the bar", () => {
    const column = squareColumn({ length: 50, size: 10, gap: 2, fit: true });
    expect(column.count).toBe(4);
    expect(column.length).toBe(50);
    expect(column.gap).toBeCloseTo(10 / 3);
    expect(column.offsets.at(-1)! + 10).toBeCloseTo(50);
  });

  test("nothing to draw for no length", () => {
    expect(squareColumn({ length: 0, size: 10, gap: 2 }).count).toBe(0);
    expect(squareColumn({ length: 5, size: 10, gap: 2 }).count).toBe(1);
  });
});

describe("depth", () => {
  test("is held under the gap and the width", () => {
    expect(depthLimit(50, 40)).toBe(7);
    expect(depthLimit(40, 40)).toBe(0);
    expect(depthLimit(42, 40)).toBe(1);
    expect(depthLimit(100, 20)).toBeCloseTo(4.4);
  });

  test("grows with the distance from the middle", () => {
    expect(depthOf(0, 80, 6)).toEqual({ depth: 0, rise: 0 });
    expect(depthOf(1, 80, 6).depth).toBe(6);
    expect(depthOf(1, 3, 6).depth).toBe(3);
    expect(depthOf(1, 80, 6).rise).toBeCloseTo(2.7);
    expect(depthOf(5, 80, 6).depth).toBe(6);
  });

  test("faces lean to the side given", () => {
    const rect = { x: 10, y: 20, width: 30, height: 40 };
    const out = depthFaces(rect, 5, 2, 1);
    expect(out.side[0]).toEqual([40, 20]);
    expect(out.side[1]).toEqual([45, 18]);
    expect(out.lid[2]).toEqual([45, 18]);
    const back = depthFaces(rect, 5, 2, -1);
    expect(back.side[0]).toEqual([10, 20]);
    expect(back.side[1]).toEqual([5, 18]);
    expect(back.lid[3]).toEqual([5, 18]);
  });
});

describe("whiskers and lollipops", () => {
  test("a whisker has a line and a cap at each end", () => {
    const { line, caps } = whiskerSegments({ center: 10, low: 40, high: 70, halfCap: 4 });
    expect(line).toEqual([
      [10, 40],
      [10, 70],
    ]);
    expect(caps).toEqual([
      [
        [6, 40],
        [14, 40],
      ],
      [
        [6, 70],
        [14, 70],
      ],
    ]);
    expect(whiskerSegments({ center: 10, low: 40, high: 70, halfCap: 0 }).caps).toEqual([]);
  });

  test("a stem stops short of the dot and a short one is not drawn", () => {
    expect(lollipopStem(100, 40, 6, 3)).toEqual({ from: 100, to: 49, visible: true });
    expect(lollipopStem(100, 160, 6, 3)).toEqual({ from: 100, to: 151, visible: true });
    expect(lollipopStem(100, 95, 6, 3).visible).toBe(false);
  });
});

describe("box plots", () => {
  test("quantiles blend between samples", () => {
    expect(quantileSorted([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(quantileSorted([1, 2, 3, 4, 5], 0.25)).toBe(2);
    expect(quantileSorted([], 0.5)).toBeNaN();
  });

  test("whiskers stop at the fences and the rest are outliers", () => {
    const stats = boxPlotStats([1, 2, 3, 4, 5, 6, 7, 8, 9, 100]);
    expect(stats.boxQ1).toBe(3.25);
    expect(stats.boxMedian).toBe(5.5);
    expect(stats.boxQ3).toBe(7.75);
    expect(stats.boxMin).toBe(1);
    expect(stats.boxMax).toBe(9);
    expect(stats.boxOutliers).toEqual([100]);
    expect(stats.boxCount).toBe(10);
    expect(stats.boxMean).toBe(14.5);
    const full = boxPlotStats([1, 2, 3, 4, 5, 6, 7, 8, 9, 100], "minmax");
    expect(full.boxMax).toBe(100);
    expect(full.boxOutliers).toEqual([]);
  });

  test("rows keep their fields and skip what is not a number", () => {
    const [row] = boxPlotData([{ name: "a", values: [1, Number.NaN, "x", 3, 5] }]);
    expect(row!.name).toBe("a");
    expect(row!.boxCount).toBe(3);
    expect(row!.boxMedian).toBe(3);
    const [empty] = boxPlotData([{ name: "b" }]);
    expect(empty!.boxCount).toBe(0);
    expect(empty!.boxMedian).toBeNaN();
    const [own] = boxPlotData([{ name: "c", samples: [1, 2, 3] }], { valuesKey: "samples" });
    expect(own!.boxMedian).toBe(2);
  });
});

describe("waterfalls", () => {
  const rows = [
    { label: "Open", value: 100, total: true },
    { label: "Gain", value: 30 },
    { label: "Loss", value: -50 },
    { label: "Sub", total: true },
    { label: "Skip", value: "x" },
    { label: "Gain", value: 10 },
    { label: "Close", total: true },
  ];

  test("each row starts where the last ended", () => {
    const out = waterfallData(rows);
    expect(out.map((row) => [row.waterfallStart, row.waterfallEnd, row.waterfallKind])).toEqual([
      [0, 100, "total"],
      [100, 130, "increase"],
      [130, 80, "decrease"],
      [0, 80, "total"],
      [80, 80, "increase"],
      [80, 90, "increase"],
      [0, 90, "total"],
    ]);
  });

  test("colors follow the kind and can be replaced", () => {
    const out = waterfallData(rows, { colors: { total: "red" } });
    expect(out[0]!.waterfallColor).toBe("red");
    expect(out[1]!.waterfallColor).not.toBe(out[2]!.waterfallColor);
    expect(out[1]!.label).toBe("Gain");
  });

  test("keys can be renamed", () => {
    const out = waterfallData([{ n: 5 }, { n: 1, sum: 1 }], { valueKey: "n", totalKey: "sum" });
    expect(out.map((row) => row.waterfallEnd)).toEqual([5, 1]);
  });
});

describe("changing data", () => {
  const before = [
    { name: "a", v: 10, w: 1 },
    { name: "b", v: 20, w: 2 },
    { name: "c", v: 30, w: 3 },
  ];

  test("the signature changes with a value or a category and with nothing else", () => {
    const same = before.map((row) => ({ ...row, extra: "x" }));
    expect(rowSignature(same, "name", ["v", "w"])).toBe(rowSignature(before, "name", ["v", "w"]));
    expect(rowSignature([{ ...before[0]!, v: 11 }], "name", ["v"])).not.toBe(
      rowSignature([before[0]!], "name", ["v"]),
    );
    expect(rowSignature([{ ...before[0]!, name: "z" }], "name", ["v"])).not.toBe(
      rowSignature([before[0]!], "name", ["v"]),
    );
  });

  test("a value runs from where it was to where it goes", () => {
    const after = [
      { name: "a", v: 20, w: 1 },
      { name: "b", v: 20, w: 2 },
      { name: "c", v: 0, w: 3 },
    ];
    expect(mixRows(before, after, "name", ["v"], 0).rows.map((row) => row.v)).toEqual([10, 20, 30]);
    expect(mixRows(before, after, "name", ["v"], 0.5).rows.map((row) => row.v)).toEqual([
      15, 20, 15,
    ]);
    expect(mixRows(before, after, "name", ["v"], 1).rows.map((row) => row.v)).toEqual([20, 20, 0]);
  });

  test("a row is the same bar by its category, wherever it sits now", () => {
    const sorted = [before[2]!, before[0]!, before[1]!];
    const half = mixRows(before, sorted, "name", ["v"], 0.5);
    // c was at 2 and is at 0; a was at 0 and is at 1; b was at 1 and is at 2.
    expect(half.slots).toEqual([1, 0.5, 1.5]);
    expect(half.rows.map((row) => row.v)).toEqual([30, 10, 20]);
    expect(mixRows(before, sorted, "name", ["v"], 1).slots).toEqual([0, 1, 2]);
  });

  test("a row that was not there is at its final value, in its own place", () => {
    const grown = [...before, { name: "d", v: 40, w: 4 }];
    const mid = mixRows(before, grown, "name", ["v"], 0.3);
    expect(mid.rows[3]!.v).toBe(40);
    expect(mid.slots[3]).toBe(3);
  });

  test("a value that is not a number is left as it is", () => {
    const gap = [{ name: "a", v: null as unknown as number, w: 1 }];
    expect(mixRows(before, gap, "name", ["v"], 0.5).rows[0]!.v).toBeNull();
  });

  test("pairs mix, and decimals are counted", () => {
    expect(mixPair([0, 10], [0, 30], 0.5)).toEqual([0, 20]);
    expect(decimalsOf(12)).toBe(0);
    expect(decimalsOf(12.34)).toBe(2);
    expect(decimalsOf(0.5)).toBe(1);
    expect(decimalsOf(Number.NaN)).toBe(0);
  });
});

describe("dates, weekends and categories", () => {
  test("a date is a Date or a day text, and nothing else", () => {
    expect(dateOf(new Date(2026, 9, 5))?.getDate()).toBe(5);
    expect(dateOf("2026-10-05")?.getDate()).toBe(5);
    expect(dateOf("2026-10-05", true)?.getUTCDate()).toBe(5);
    expect(dateOf("Jan")).toBeNull();
    expect(dateOf(5)).toBeNull();
    expect(dateOf(new Date("nope"))).toBeNull();
  });

  const days = Array.from({ length: 14 }, (_, index) => ({ day: new Date(2026, 9, 5 + index) }));

  test("the weekend rows are the Saturdays and Sundays unless told otherwise", () => {
    // The 5th of October 2026 is a Monday.
    expect(weekendRows(days, "day")).toEqual([5, 6, 12, 13]);
    expect(weekendRows(days, "day", [5])).toEqual([4, 11]);
    expect(weekendRows([{ day: "no" }], "day")).toEqual([]);
  });

  test("a category is found by its text, or a date by its day", () => {
    const named = [{ k: "Jan" }, { k: "Feb" }];
    expect(rowOfCategory(named, "k", "Feb")).toBe(1);
    expect(rowOfCategory(named, "k", "Mar")).toBe(-1);
    expect(rowOfCategory(days, "day", new Date(2026, 9, 15, 14, 30))).toBe(10);
    expect(rowOfCategory(days, "day", "2026-10-07")).toBe(2);
  });

  test("a label count is a number, or one for each width of the chart", () => {
    expect(labelCountAt(undefined, 500, 9)).toBe(9);
    expect(labelCountAt(6, 500, 9)).toBe(6);
    const spec = { base: 4, md: 8, xl: 14 };
    expect(labelCountAt(spec, 500, 9)).toBe(4);
    expect(labelCountAt(spec, 700, 9)).toBe(4);
    expect(labelCountAt(spec, 800, 9)).toBe(8);
    expect(labelCountAt(spec, 1100, 9)).toBe(8);
    expect(labelCountAt(spec, 1300, 9)).toBe(14);
    expect(labelCountAt(0, 500, 9)).toBe(1);
  });
});
