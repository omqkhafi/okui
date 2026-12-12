// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  computeRadialDotGrid,
  computeValueDomain,
  createRadialScale,
  degreesToRadians,
  radialAngleToBin,
  radialArcBounds,
  radialArcFraction,
  radialNumberAt,
  radialSeriesColor,
  radialTimeOf,
  radialValueTicks,
} from "../../registry/okui/lib/radial-chart-core";
import { TAU, isFullArc, polarToCartesian } from "../../registry/okui/lib/polar-core";

const close = (a: number, b: number, digits = 6) => expect(a).toBeCloseTo(b, digits);

describe("angles and arcs", () => {
  test("0 is 12 o'clock and the angle grows clockwise", () => {
    const top = polarToCartesian(0, 10);
    close(top.x, 0);
    close(top.y, -10);
    const right = polarToCartesian(Math.PI / 2, 10);
    close(right.x, 10);
    close(right.y, 0);
  });

  test("degrees become radians, and a bin is found from its angle", () => {
    close(degreesToRadians(180), Math.PI);
    expect(radialAngleToBin(0.01, 96)).toBe(0);
    expect(radialAngleToBin(TAU - 0.01, 96)).toBe(95);
    expect(radialAngleToBin(-0.01, 96)).toBe(95);
  });

  test("the fraction of an arc runs from its start, clockwise or counter-clockwise", () => {
    close(radialArcFraction(Math.PI / 2, 0, TAU)!, 0.25);
    // A semicircle across the top, -90 to 90 degrees
    const lo = degreesToRadians(-90);
    const hi = degreesToRadians(90);
    close(radialArcFraction(0, lo, hi)!, 0.5);
    expect(radialArcFraction(Math.PI, lo, hi)).toBeNull();
    // Negated, the arc starts at 90 degrees and sweeps counter-clockwise through the top, so 45 degrees
    // to the left of 12 o'clock is three quarters of the way
    close(radialArcFraction(-Math.PI / 4, -lo, -hi)!, 0.75);
    expect(radialArcFraction(1, 0, 0)).toBeNull();
  });

  test("a full turn is a full arc, in either direction", () => {
    expect(isFullArc(0, TAU)).toBe(true);
    expect(isFullArc(0, -TAU)).toBe(true);
    expect(isFullArc(0, Math.PI)).toBe(false);
  });

  test("a semicircle is cropped to a box twice as wide as it is tall", () => {
    const box = radialArcBounds(degreesToRadians(-90), degreesToRadians(90));
    close(box.maxX - box.minX, 2);
    close(box.maxY - box.minY, 1);
    // Mirroring the arc keeps the box
    const mirrored = radialArcBounds(degreesToRadians(90), degreesToRadians(-90));
    close(mirrored.maxX - mirrored.minX, 2);
    close(mirrored.maxY - mirrored.minY, 1);
  });
});

describe("the value scale", () => {
  test("a radial scale keeps the area, not the length, in step with the value", () => {
    const scale = createRadialScale({ maxValue: 100, innerRadius: 10, outerRadius: 50 });
    close(scale(0), 10);
    close(scale(100), 50);
    // Half the value is half the area between the radii, so past half the length
    const half = scale(50);
    close(half * half - 100, (2500 - 100) / 2);
    close(scale(1000), 50);
  });

  test("ticks are round values", () => {
    expect(radialValueTicks([0, 100], 5)).toEqual([0, 20, 40, 60, 80, 100]);
  });

  test("numbers and times are read from a datum", () => {
    expect(radialNumberAt({ a: 3 }, "a")).toBe(3);
    expect(radialNumberAt({ a: null }, "a")).toBeNull();
    expect(radialNumberAt({ a: Number.NaN }, "a")).toBeNull();
    expect(radialNumberAt(undefined, "a")).toBeNull();
    expect(radialTimeOf(new Date(5))).toBe(5);
    expect(radialTimeOf("2026-01-01T00:00:00Z")).toBe(Date.UTC(2026, 0, 1));
    expect(radialTimeOf("nope")).toBeNull();
  });
});

describe("the value domain", () => {
  const data = [
    { a: 3, b: 4, extra: 20 },
    { a: 10, b: 1, extra: 2 },
    { a: null, b: null, extra: 7 },
  ];
  const series = [{ dataKey: "a" }, { dataKey: "b" }];
  const domain = (over: Partial<Parameters<typeof computeValueDomain>[0]>) =>
    computeValueDomain({
      data,
      series,
      valueKeys: [],
      maxValue: "auto",
      minValue: 0,
      nice: false,
      ...over,
    });

  test("auto is the largest single value, and stacked the largest sum of a bin", () => {
    expect(domain({})).toEqual([0, 10]);
    expect(domain({ maxValue: "stacked" })).toEqual([0, 11]);
  });

  test("a number is used as it is", () => {
    expect(domain({ maxValue: 50, nice: true })).toEqual([0, 50]);
  });

  test("valueKeys pull other keys into the domain, and auto takes the smallest value as the base", () => {
    expect(domain({ valueKeys: ["extra"] })).toEqual([0, 20]);
    expect(domain({ valueKeys: ["extra"], minValue: "auto" })[0]).toBe(1);
  });

  test("an automatic domain is rounded outward to round ticks unless turned off", () => {
    expect(domain({ nice: true, maxValue: "stacked" })).toEqual([0, 12]);
  });
});

describe("the dot grid", () => {
  const input = { binCount: 24, baseRadius: 40, spacing: 6, rows: 4 };

  test("every bin gets dots, and a column layout has one dot per bin on every row", () => {
    const columns = computeRadialDotGrid({ ...input, layout: "columns" });
    expect(columns).toHaveLength(24);
    for (const bin of columns) expect(bin).toHaveLength(4);
  });

  test("a grid layout puts more dots on the outer rows", () => {
    const grid = computeRadialDotGrid({ ...input, layout: "grid" }).flat();
    const count = (row: number) => grid.filter((dot) => dot.row === row).length;
    expect(count(3)).toBeGreaterThan(count(0));
  });

  test("a right-to-left chart mirrors the bins: the same dots at the negated angles", () => {
    const ltr = computeRadialDotGrid({ ...input, layout: "columns" });
    const rtl = computeRadialDotGrid({ ...input, layout: "columns", direction: -1 });
    const a = ltr[3]![0]!;
    const b = rtl[3]![0]!;
    close(b.angle, -a.angle);
    close(b.x, -a.x);
    close(b.y, a.y);
  });
});

describe("series colors", () => {
  test("a series takes its own color, then the chart's colors, then the palette by place", () => {
    expect(radialSeriesColor({ color: "red" }, 0, "theme", ["blue"])).toBe("red");
    expect(radialSeriesColor({}, 0, "theme", ["blue"])).toBe("blue");
    expect(radialSeriesColor({}, 1)).toContain("--ok-series-2");
    expect(radialSeriesColor(undefined, 0)).toBe("var(--foreground)");
  });
});
