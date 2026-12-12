// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  dashTailClips,
  evenlySpacedIndices,
  fadeGradientStops,
  layoutValueLabels,
  resolveFadeSides,
  sharedValueLabelCount,
  layerEdge,
  stackShare,
  valueLabelCount,
  verticalFadeStops,
  LOADING,
  pulseClip,
  skeletonHeights,
  skeletonValues,
  sweepGradientStops,
} from "../../registry/okui/lib/area-chart-core";

describe("stacks", () => {
  test("a share is the part of the row's total, and an empty row shares nothing", () => {
    expect(stackShare(1, 4)).toBe(0.25);
    expect(stackShare(-1, 4)).toBe(0.25);
    expect(stackShare(1, 0)).toBe(0);
    expect(stackShare(Number.NaN, 4)).toBe(0);
  });

  test("the edge that marks a layer is its top above zero and its bottom below it", () => {
    expect(layerEdge(2, 5, 3)).toBe(5);
    expect(layerEdge(-3, -1, -2)).toBe(-3);
    expect(layerEdge(0, 0, 0)).toBe(0);
  });
});

describe("fades", () => {
  test("true fades both sides by 15 percent, a side name fades one", () => {
    expect(resolveFadeSides(true)).toMatchObject({
      start: true,
      end: true,
      startLength: 15,
      endLength: 15,
    });
    expect(resolveFadeSides("start")).toMatchObject({ start: true, end: false, any: true });
    expect(resolveFadeSides("end")).toMatchObject({ start: false, end: true });
    expect(resolveFadeSides(false).any).toBe(false);
    expect(resolveFadeSides(undefined).any).toBe(false);
  });

  test("an object sets each zone, clamped to 0 through 50, and 0 turns a side off", () => {
    expect(resolveFadeSides({ start: 30, end: 0 })).toMatchObject({
      start: true,
      end: false,
      startLength: 30,
    });
    expect(resolveFadeSides({ start: 90, end: -3 })).toMatchObject({
      startLength: 50,
      endLength: 0,
    });
  });

  test("the gradient is clear at the faded side and the start side is the right one when mirrored", () => {
    const fade = resolveFadeSides({ start: 10, end: 30 });
    expect(fadeGradientStops(fade)).toEqual([
      { offset: "0%", opacity: 0 },
      { offset: "10%", opacity: 1 },
      { offset: "70%", opacity: 1 },
      { offset: "100%", opacity: 0 },
    ]);
    expect(fadeGradientStops(fade, true)).toEqual([
      { offset: "0%", opacity: 0 },
      { offset: "30%", opacity: 1 },
      { offset: "90%", opacity: 1 },
      { offset: "100%", opacity: 0 },
    ]);
  });

  test("one faded side leaves the other solid and offsets stay unique", () => {
    const stops = fadeGradientStops(resolveFadeSides("end"));
    expect(stops).toEqual([
      { offset: "0%", opacity: 1 },
      { offset: "85%", opacity: 1 },
      { offset: "100%", opacity: 0 },
    ]);
    expect(new Set(stops.map((s) => s.offset)).size).toBe(stops.length);
  });

  test("fadeBottom holds the top opacity, then fades straight to nothing over the bottom part", () => {
    expect(verticalFadeStops({ topOpacity: 0.4, fadeBottom: 40 })).toEqual([
      { offset: 0, opacity: 0.4 },
      { offset: 0.6, opacity: 0.4 },
      { offset: 1, opacity: 0 },
    ]);
    expect(verticalFadeStops({ topOpacity: 0.4, fadeBottom: 100 })).toEqual([
      { offset: 0, opacity: 0.4 },
      { offset: 1, opacity: 0 },
    ]);
    expect(verticalFadeStops({ topOpacity: 0.4, fadeBottom: 0 })).toEqual([
      { offset: 0, opacity: 0.4 },
      { offset: 1, opacity: 0.4 },
    ]);
  });

  test("without fadeBottom the fill runs from the top opacity to the bottom one over the span", () => {
    expect(verticalFadeStops({ topOpacity: 0.4 })).toEqual([
      { offset: 0, opacity: 0.4 },
      { offset: 1, opacity: 0 },
    ]);
    expect(verticalFadeStops({ topOpacity: 0.4, bottomOpacity: 0.1, span: 0.5 })).toEqual([
      { offset: 0, opacity: 0.4 },
      { offset: 0.5, opacity: 0.1 },
      { offset: 1, opacity: 0.1 },
    ]);
  });
});

describe("dashed tail", () => {
  const xs = [0, 25, 50, 75, 100];

  test("the solid part runs to the pixel of the row and the dashed part from it", () => {
    expect(dashTailClips({ xs, dashFromIndex: 3, width: 100 })).toEqual({
      solid: { x: 0, width: 75 },
      dashed: { x: 75, width: 25 },
    });
  });

  test("mirrored, the solid part is on the right", () => {
    const mirrored = [100, 75, 50, 25, 0];
    expect(dashTailClips({ xs: mirrored, dashFromIndex: 3, width: 100, rtl: true })).toEqual({
      solid: { x: 25, width: 75 },
      dashed: { x: 0, width: 25 },
    });
  });

  test("an index that is not a row gives no tail", () => {
    expect(dashTailClips({ xs, dashFromIndex: undefined, width: 100 })).toBeNull();
    expect(dashTailClips({ xs, dashFromIndex: -1, width: 100 })).toBeNull();
    expect(dashTailClips({ xs, dashFromIndex: 5, width: 100 })).toBeNull();
    expect(dashTailClips({ xs, dashFromIndex: 1.5, width: 100 })).toBeNull();
  });
});

describe("value labels", () => {
  test("the count follows the width, the minimum is a preference and the maximum a ceiling", () => {
    expect(valueLabelCount(20, 480)).toBe(10);
    expect(valueLabelCount(20, 48)).toBe(2);
    expect(valueLabelCount(20, 480, 2, 4)).toBe(4);
    expect(valueLabelCount(20, 480, 2, 0)).toBe(0);
    expect(valueLabelCount(3, 480)).toBe(3);
    expect(valueLabelCount(20, 0, 5)).toBe(5);
  });

  test("series share the smallest count that asked for any", () => {
    expect(sharedValueLabelCount([6, 3, 0])).toBe(3);
    expect(sharedValueLabelCount([0, 0])).toBe(0);
    expect(sharedValueLabelCount([])).toBe(0);
  });

  test("indices spread evenly with both ends", () => {
    expect(evenlySpacedIndices(10, 3)).toEqual([0, 5, 9]);
    expect(evenlySpacedIndices(10, 1)).toEqual([0]);
    expect(evenlySpacedIndices(2, 5)).toEqual([0, 1]);
    expect(evenlySpacedIndices(10, 0)).toEqual([]);
  });

  test("labels go above their points, below when there is no room, and never overlap", () => {
    const box = (index: number, x: number, y: number) => ({ index, x, y, width: 30, height: 12 });
    const placed = layoutValueLabels([box(0, 50, 60), box(1, 55, 62), box(2, 150, 8)], 200, 100);
    // The two near each other cannot both stay, and the one near the top goes below its point.
    const near = placed.filter((p) => p.index < 2);
    expect(near.length).toBe(2);
    const [first, second] = near;
    expect(
      Math.abs((first?.y ?? 0) - (second?.y ?? 0)) >= 12 ||
        Math.abs((first?.x ?? 0) - (second?.x ?? 0)) >= 30,
    ).toBe(true);
    const top = placed.find((p) => p.index === 2);
    expect(top?.y).toBeGreaterThan(8);
  });

  test("labels outside the plot or wider than it are dropped", () => {
    expect(
      layoutValueLabels([{ index: 0, x: -5, y: 50, width: 30, height: 12 }], 200, 100),
    ).toEqual([]);
    expect(
      layoutValueLabels([{ index: 0, x: 50, y: 50, width: 300, height: 12 }], 200, 100),
    ).toEqual([]);
    expect(layoutValueLabels([], 200, 100)).toEqual([]);
  });

  test("a label at the edge is nudged inside it", () => {
    const [placed] = layoutValueLabels(
      [{ index: 0, x: 2, y: 50, width: 30, height: 12 }],
      200,
      100,
    );
    expect((placed?.x ?? 0) - 15).toBeGreaterThanOrEqual(4);
  });
});

describe("loading", () => {
  test("the pulse's line is the same slow wave on a rise every time", () => {
    expect(skeletonValues()).toEqual([110, 152, 155, 126, 110, 137, 185]);
    expect(skeletonValues()).toEqual(skeletonValues());
  });

  test("the sweep's shape is the same for a seed, differs between seeds and stays in range", () => {
    const a = skeletonHeights(14, 0);
    expect(a).toEqual(skeletonHeights(14, 0));
    expect(a).not.toEqual(skeletonHeights(14, 1));
    for (const height of a) {
      expect(height).toBeGreaterThanOrEqual(LOADING.sweepMin);
      expect(height).toBeLessThan(LOADING.sweepMax);
    }
  });

  test("the band's edges follow a squared sine, soft at both ends and strongest in the middle", () => {
    const stops = sweepGradientStops();
    expect(stops).toHaveLength(17);
    expect(stops[0]).toEqual({ offset: "0%", opacity: 0.05 });
    expect(stops[8]).toEqual({ offset: "50%", opacity: 0.9 });
    expect(stops.at(-1)).toEqual({ offset: "100%", opacity: 0.05 });
  });

  test("the pulse's clip grows from the start over the first half and shrinks toward the end over the second", () => {
    expect(pulseClip(0, 400)).toEqual({ x: -10, width: 0 });
    expect(pulseClip(0.25, 400)).toEqual({ x: -10, width: 210 });
    expect(pulseClip(0.5, 400)).toEqual({ x: -10, width: 420 });
    expect(pulseClip(0.75, 400)).toEqual({ x: 200, width: 210 });
    const end = pulseClip(1, 400);
    expect(end.width).toBe(0);
    expect(end.x).toBe(410);
  });
});
