// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  funnelMove,
  funnelNorms,
  funnelRings,
  gridBands,
  gridLines,
  hSegmentPath,
  ringHoverScale,
  ringSpring,
  segmentLength,
  seriesSlot,
  vSegmentPath,
} from "../../registry/okui/lib/funnel-chart-core";

describe("funnel stage paths", () => {
  test("a curved stage narrows from one share of the first value to the next", () => {
    expect(hSegmentPath(1, 0.5, 100, 200, 1)).toBe(
      "M 0 12 C 55.00000000000001 12, 44.99999999999999 56, 100 56 L 100 144 C 44.99999999999999 144, 55.00000000000001 188, 0 188 Z",
    );
  });

  test("straight edges are a trapezoid", () => {
    expect(hSegmentPath(1, 0.5, 100, 200, 1, true)).toBe("M 0 12 L 100 56 L 100 144 L 0 188 Z");
    expect(vSegmentPath(1, 0.5, 100, 200, 1, true)).toBe("M 12 0 L 56 100 L 144 100 L 188 0 Z");
  });

  test("a right-to-left stage is the mirror image, wide end at the right", () => {
    expect(hSegmentPath(1, 0.5, 100, 200, 1, true, true)).toBe(
      "M 100 12 L 0 56 L 0 144 L 100 188 Z",
    );
  });

  test("a curved vertical stage is symmetric round the middle", () => {
    const d = vSegmentPath(1, 0.5, 100, 200, 1);
    expect(d.startsWith("M 12 0 C 12 55")).toBe(true);
    expect(d).toContain("L 144 100");
  });
});

describe("funnel rings and hover", () => {
  test("three rings: narrower and more opaque inward", () => {
    const rings = funnelRings(3);
    expect(rings.map((r) => Number(r.scale.toFixed(4)))).toEqual([1, 0.8833, 0.7667]);
    expect(rings.map((r) => Number(r.opacity.toFixed(3)))).toEqual([0.18, 0.505, 0.83]);
    expect(funnelRings(1)).toEqual([{ scale: 1, opacity: 0.18 }]);
  });

  test("the hover grows the inner ring by 12% on a softer spring", () => {
    expect([0, 1, 2].map((i) => Number(ringHoverScale(i, 3).toFixed(2)))).toEqual([1, 1.06, 1.12]);
    expect([0, 1, 2].map((i) => ringSpring(i))).toEqual([
      { type: "spring", stiffness: 300, damping: 24 },
      { type: "spring", stiffness: 240, damping: 21 },
      { type: "spring", stiffness: 180, damping: 18 },
    ]);
    expect(ringSpring(8).stiffness).toBeGreaterThan(0);
    expect(ringSpring(8).damping).toBeGreaterThan(0);
  });

  test("the first value is 100%, and nothing above zero is drawn as nothing", () => {
    expect(funnelNorms([200, 100, 50])).toEqual([1, 0.5, 0.25]);
    expect(funnelNorms([0, 10])).toEqual([0, 0]);
    expect(funnelNorms([])).toEqual([]);
  });

  test("the stages share the box less the gaps", () => {
    expect(segmentLength(416, 5, 4)).toBe(80);
    expect(segmentLength(100, 0, 4)).toBe(0);
  });
});

describe("funnel colors", () => {
  test("a chart token names a series; any other color is itself", () => {
    expect(seriesSlot("var(--chart-1)")).toBe(0);
    expect(seriesSlot("chart-5")).toBe(4);
    expect(seriesSlot("var(--chart-6)")).toBeNull();
    expect(seriesSlot("var(--chart-line-primary)")).toBeNull();
    expect(seriesSlot("red")).toBeNull();
  });
});

describe("funnel grid", () => {
  const input = { count: 3, width: 308, height: 100, gap: 4, orientation: "horizontal" } as const;

  test("bands sit behind every other stage, mirrored right to left", () => {
    expect(gridBands({ ...input, dir: "ltr" }).map((b) => b.x)).toEqual([0, 208]);
    expect(gridBands({ ...input, dir: "rtl" }).map((b) => b.x)).toEqual([208, 0]);
  });

  test("lines sit in the middle of each gap", () => {
    expect(gridLines({ ...input, dir: "ltr" }).map((l) => l.x1)).toEqual([102, 206]);
    expect(gridLines({ ...input, dir: "rtl" }).map((l) => l.x1)).toEqual([206, 102]);
  });

  test("a vertical grid runs across and ignores the page direction", () => {
    const vertical = { ...input, width: 100, height: 308, orientation: "vertical" } as const;
    expect(gridLines({ ...vertical, dir: "rtl" }).map((l) => l.y1)).toEqual([102, 206]);
    expect(gridBands({ ...vertical, dir: "rtl" }).map((b) => b.y)).toEqual([0, 208]);
    expect(gridLines({ ...vertical, count: 1, dir: "ltr" })).toEqual([]);
  });
});

describe("funnel keys", () => {
  test("the arrow along the reading direction goes to the next stage", () => {
    expect(funnelMove("ArrowRight", 1, 5, "horizontal", "ltr")).toBe(2);
    expect(funnelMove("ArrowLeft", 1, 5, "horizontal", "ltr")).toBe(0);
    expect(funnelMove("ArrowLeft", 1, 5, "horizontal", "rtl")).toBe(2);
    expect(funnelMove("ArrowRight", 1, 5, "horizontal", "rtl")).toBe(0);
  });

  test("a vertical funnel moves down and up", () => {
    expect(funnelMove("ArrowDown", 0, 5, "vertical", "rtl")).toBe(1);
    expect(funnelMove("ArrowUp", 0, 5, "vertical", "ltr")).toBe(0);
    expect(funnelMove("ArrowRight", 0, 5, "vertical", "ltr")).toBeNull();
  });

  test("Home and End, the ends, and keys that do nothing", () => {
    expect(funnelMove("Home", 3, 5, "horizontal", "ltr")).toBe(0);
    expect(funnelMove("End", 0, 5, "vertical", "ltr")).toBe(4);
    expect(funnelMove("ArrowRight", 4, 5, "horizontal", "ltr")).toBe(4);
    expect(funnelMove("ArrowRight", null, 5, "horizontal", "ltr")).toBe(0);
    expect(funnelMove("Enter", 1, 5, "horizontal", "ltr")).toBeNull();
    expect(funnelMove("Home", null, 0, "horizontal", "ltr")).toBeNull();
  });
});
