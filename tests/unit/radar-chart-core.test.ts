// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  DEFAULT_CHART_ENTER_TRANSITION,
  GRID_RING_STAGGER_S,
  gridLabelDelay,
  gridRingPath,
  polarPoint,
  positionsToPath,
  radarAngle,
  stepSeries,
  transitionWithDelay,
} from "../../registry/okui/lib/radar-chart-core";

const close = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-9);

describe("radar angles", () => {
  test("the first metric is at the top and the rest run clockwise in LTR", () => {
    const top = polarPoint(100, radarAngle(0, 4));
    close(top.x, 0);
    close(top.y, -100);
    const second = polarPoint(100, radarAngle(1, 4));
    close(second.x, 100);
    close(second.y, 0);
    const third = polarPoint(100, radarAngle(2, 4));
    close(third.x, 0);
    close(third.y, 100);
  });

  test("the whole circle mirrors in RTL: the second metric is on the left, the first still on top", () => {
    const top = polarPoint(100, radarAngle(0, 4, true));
    close(top.x, 0);
    close(top.y, -100);
    const second = polarPoint(100, radarAngle(1, 4, true));
    close(second.x, -100);
    close(second.y, 0);
    for (let index = 0; index < 5; index += 1) {
      const ltr = polarPoint(80, radarAngle(index, 5));
      const rtl = polarPoint(80, radarAngle(index, 5, true));
      close(rtl.x, -ltr.x);
      close(rtl.y, ltr.y);
    }
  });
});

describe("radar paths", () => {
  test("a polygon is a closed path through its points", () => {
    expect(positionsToPath([])).toBe("");
    expect(
      positionsToPath([
        { x: 0, y: -10 },
        { x: 10, y: 5 },
        { x: -10, y: 5 },
      ]),
    ).toBe("M 0,-10 L 10,5 L -10,5 Z");
  });

  test("a grid ring has a corner on every spoke, the first at the top", () => {
    const path = gridRingPath(5, 100);
    const points = path
      .replace(/^M/, "")
      .split("L")
      .map((pair) => pair.split(",").map(Number));
    // One corner for each metric, closed by a point back at the first.
    expect(points).toHaveLength(6);
    close(points[0]![0]!, 0);
    close(points[0]![1]!, -100);
    close(points[5]![0]!, 0);
    close(points[5]![1]!, -100);
    // Every corner lies on the spoke of its metric.
    for (let index = 0; index < 5; index += 1) {
      const spoke = polarPoint(100, radarAngle(index, 5));
      expect(Math.abs(points[index]![0]! - spoke.x)).toBeLessThan(1e-3);
      expect(Math.abs(points[index]![1]! - spoke.y)).toBeLessThan(1e-3);
    }
  });
});

describe("radar keys", () => {
  test("the arrow toward the end edge moves on, and the two sides swap in RTL", () => {
    expect(stepSeries("ArrowRight", 0, 4, false)).toBe(1);
    expect(stepSeries("ArrowLeft", 1, 4, false)).toBe(0);
    expect(stepSeries("ArrowLeft", 0, 4, true)).toBe(1);
    expect(stepSeries("ArrowRight", 1, 4, true)).toBe(0);
    expect(stepSeries("ArrowDown", 0, 4, true)).toBe(1);
    expect(stepSeries("ArrowUp", 1, 4, false)).toBe(0);
  });

  test("Home and End jump to the ends, and the ends hold", () => {
    expect(stepSeries("Home", 2, 4, false)).toBe(0);
    expect(stepSeries("End", 0, 4, false)).toBe(3);
    expect(stepSeries("ArrowRight", 3, 4, false)).toBe(3);
    expect(stepSeries("ArrowLeft", 0, 4, false)).toBe(0);
  });

  test("from nothing the first arrow enters at an end, and other keys and empty charts do nothing", () => {
    expect(stepSeries("ArrowRight", null, 4, false)).toBe(0);
    expect(stepSeries("ArrowLeft", null, 4, false)).toBe(3);
    expect(stepSeries("a", 1, 4, false)).toBeNull();
    expect(stepSeries("Home", null, 0, false)).toBeNull();
  });
});

describe("radar motion", () => {
  test("the labels start once half of the rings have", () => {
    expect(gridLabelDelay(5)).toBeCloseTo(5 * GRID_RING_STAGGER_S * 0.5);
    expect(gridLabelDelay(4, 0.1)).toBeCloseTo(0.2);
  });

  test("a delay goes on the given transition, or on the default one", () => {
    expect(transitionWithDelay(undefined, 0.3)).toEqual({
      ...DEFAULT_CHART_ENTER_TRANSITION,
      delay: 0.3,
    });
    expect(transitionWithDelay({ type: "spring", stiffness: 10 }, 0.1)).toEqual({
      type: "spring",
      stiffness: 10,
      delay: 0.1,
    });
  });
});
