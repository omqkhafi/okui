// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  allocateTicks,
  arcPath,
  computeArcs,
  getSliceOffset,
  pieLegendItems,
  pieShare,
  polar,
  sliceTicks,
} from "../../registry/okui/lib/pie-chart-core";

const data = [
  { label: "A", value: 50 },
  { label: "B", value: 30, color: "#123456" },
  { label: "C", value: 20 },
];

describe("computeArcs", () => {
  test("it keeps the order of the data and covers the sweep", () => {
    const arcs = computeArcs(data, -Math.PI / 2, (3 * Math.PI) / 2, 0);
    expect(arcs.map((arc) => arc.data.label)).toEqual(["A", "B", "C"]);
    expect(arcs[0]?.startAngle).toBeCloseTo(-Math.PI / 2);
    expect(arcs.at(-1)?.endAngle).toBeCloseTo((3 * Math.PI) / 2);
    expect(arcs[0]?.endAngle).toBeCloseTo(arcs[1]?.startAngle ?? NaN);
    const span = arcs.map((arc) => arc.endAngle - arc.startAngle);
    expect(span[0]).toBeCloseTo(Math.PI);
    expect(span[1]).toBeCloseTo(Math.PI * 0.6);
  });

  test("a half sweep is cut short", () => {
    const arcs = computeArcs(data, -Math.PI / 2, Math.PI / 2, 0);
    expect(arcs.at(-1)?.endAngle).toBeCloseTo(Math.PI / 2);
  });
});

describe("arcPath", () => {
  test("it draws a sector, and a ring when there is an inner radius", () => {
    expect(arcPath(0, 50, 0, Math.PI / 2)).toMatch(/^M/);
    const ring = arcPath(30, 50, 0, Math.PI);
    expect(ring).toContain("A50,50");
    expect(ring).toContain("A30,30");
  });
});

describe("geometry", () => {
  test("a slice moves out along its middle angle", () => {
    const top = getSliceOffset(-Math.PI / 4, Math.PI / 4, 10);
    expect(top.x).toBeCloseTo(0);
    expect(top.y).toBeCloseTo(-10);
    const side = getSliceOffset(Math.PI / 4, (3 * Math.PI) / 4, 10);
    expect(side.x).toBeCloseTo(10);
    expect(side.y).toBeCloseTo(0);
  });

  test("polar puts 0 at the top and runs clockwise", () => {
    expect(polar(0, 10).y).toBeCloseTo(-10);
    expect(polar(Math.PI / 2, 10).x).toBeCloseTo(10);
  });

  test("the share is a percentage and never divides by zero", () => {
    expect(pieShare(25, 100)).toBe(25);
    expect(pieShare(5, 0)).toBe(0);
  });
});

describe("ticks", () => {
  test("the slots add up to the count and follow the values", () => {
    const slots = allocateTicks([450, 325, 175, 150, 100], 96);
    expect(slots.reduce((sum, n) => sum + n, 0)).toBe(96);
    expect(slots[0]).toBeGreaterThan(slots[1] ?? 0);
    expect(slots[1]).toBeGreaterThan(slots[2] ?? 0);
  });

  test("a slice with a value always gets a tick, and one without gets none", () => {
    const slots = allocateTicks([1000, 1, 0], 20);
    expect(slots[1]).toBeGreaterThanOrEqual(1);
    expect(slots[2]).toBe(0);
    expect(slots.reduce((sum, n) => sum + n, 0)).toBe(20);
    expect(allocateTicks([0, 0], 10)).toEqual([0, 0]);
  });

  test("each slice leaves its gap and the sweep order runs around the ring", () => {
    const values = [450, 325, 175, 150, 100];
    const arcs = computeArcs(
      values.map((value, i) => ({ label: String(i), value })),
      -Math.PI / 2,
      (3 * Math.PI) / 2,
      0,
    );
    const slices = sliceTicks(arcs, values, 96, 1);
    expect(slices).toHaveLength(5);
    const total = slices.reduce((sum, slice) => sum + slice.ticks.length, 0);
    expect(total).toBe(91);
    const orders = slices.flatMap((slice) => slice.ticks.map((tick) => tick.order));
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
    expect(slices[0]?.ticks[0]?.angle).toBeGreaterThan(-Math.PI / 2);
  });

  test("no ticks without arcs or a count", () => {
    expect(sliceTicks([], [], 96, 1)).toEqual([]);
    expect(sliceTicks(computeArcs(data, 0, 6, 0), [1, 2, 3], 0, 1)).toEqual([]);
  });
});

describe("pieLegendItems", () => {
  test("a legend gets the label, the value and the color of each slice", () => {
    const items = pieLegendItems(data);
    expect(items.map((item) => item.label)).toEqual(["A", "B", "C"]);
    expect(items.map((item) => item.value)).toEqual([50, 30, 20]);
    expect(items[1]?.color).toBe("#123456");
    expect(items[0]?.color).toContain("--chart-1");
  });

  test("colors win over the palette, and an own color wins over both", () => {
    const items = pieLegendItems(data, "ocean", ["#aaaaaa", "#bbbbbb", "#cccccc"]);
    expect(items[0]?.color).toBe("#aaaaaa");
    expect(items[1]?.color).toBe("#123456");
    expect(items[2]?.color).toBe("#cccccc");
  });
});
