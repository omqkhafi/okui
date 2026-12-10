// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  boost,
  fraction,
  limit,
  resolveSteps,
  scrubSign,
  scrubValue,
  stepFor,
  stepsOf,
  wrapKey,
  wrapPosition,
} from "../../registry/okui/lib/scrub";

describe("the three steps", () => {
  test("a fine step is a tenth and a large one ten steps, unless given", () => {
    expect(resolveSteps({})).toEqual({ step: 1, smallStep: 0.1, largeStep: 10 });
    expect(resolveSteps({ step: 0.05 })).toEqual({ step: 0.05, smallStep: 0.005, largeStep: 0.5 });
    expect(resolveSteps({ step: 1, smallStep: 0.25, largeStep: 5 })).toEqual({
      step: 1,
      smallStep: 0.25,
      largeStep: 5,
    });
  });

  test("Alt chooses the fine step, Shift the large one, and Alt wins when both are held", () => {
    const steps = resolveSteps({});
    expect(stepFor({ shift: false, alt: false }, steps)).toBe(1);
    expect(stepFor({ shift: true, alt: false }, steps)).toBe(10);
    expect(stepFor({ shift: false, alt: true }, steps)).toBe(0.1);
    expect(stepFor({ shift: true, alt: true }, steps)).toBe(0.1);
  });
});

describe("direction", () => {
  test("a drag toward the end adds in both directions of writing", () => {
    // Moving right in a left-to-right page, and moving left in a right-to-left one, is toward the end.
    expect(scrubSign(false)).toBe(1);
    expect(scrubSign(true)).toBe(-1);
    const toTheRight = 40;
    expect(scrubSign(false) * toTheRight).toBeGreaterThan(0);
    expect(scrubSign(true) * -toTheRight).toBeGreaterThan(0);
    expect(scrubSign(true) * toTheRight).toBeLessThan(0);
  });
});

describe("sensitivity", () => {
  test("a step is a number of pixels, counted toward zero", () => {
    expect(stepsOf(0, 2)).toBe(0);
    expect(stepsOf(1.9, 2)).toBe(0);
    expect(stepsOf(2, 2)).toBe(1);
    expect(stepsOf(9, 4)).toBe(2);
    expect(stepsOf(-9, 4)).toBe(-2);
    expect(stepsOf(-1, 4)).toBe(0);
  });

  test("a size that is not positive falls back to two pixels", () => {
    expect(stepsOf(10, 0)).toBe(5);
    expect(stepsOf(10, -3)).toBe(5);
  });

  test("without acceleration a movement counts as it is", () => {
    expect(boost(30, 1, false)).toBe(30);
    expect(boost(-30, 1, false)).toBe(-30);
  });

  test("a slow movement is exact even with acceleration, and a quick one goes further, up to six times", () => {
    expect(boost(2, 16, true)).toBe(2);
    expect(boost(0, 16, true)).toBe(0);
    const quick = boost(20, 4, true);
    expect(quick).toBeGreaterThan(20);
    expect(boost(500, 1, true)).toBe(500 * 6);
    expect(boost(-20, 4, true)).toBe(-quick);
  });
});

describe("the value of a drag", () => {
  test("it is counted from where the drag began", () => {
    const at = (steps: number) => scrubValue({ start: 240, steps, size: 1 });
    expect(at(0)).toBe(240);
    expect(at(15)).toBe(255);
    expect(at(-15)).toBe(225);
    // Going back over the same distance comes back to the same value.
    expect(at(15)).toBe(255);
    expect(at(0)).toBe(240);
  });

  test("a large and a fine step", () => {
    expect(scrubValue({ start: 0, steps: 3, size: 10 })).toBe(30);
    expect(scrubValue({ start: 1, steps: 3, size: 0.1 })).toBe(1.3);
  });

  test("sums that are not exact in binary come out clean", () => {
    expect(scrubValue({ start: 0.1, steps: 2, size: 0.1 })).toBe(0.3);
    expect(scrubValue({ start: 0.7, steps: 1, size: 0.1 })).toBe(0.8);
  });

  test("the precision rounds the value", () => {
    expect(scrubValue({ start: 0, steps: 1, size: 1 / 3, precision: 2 })).toBe(0.33);
    expect(scrubValue({ start: 10, steps: 1, size: 0.25, precision: 1 })).toBe(10.3);
  });

  test("it stops at the limits", () => {
    expect(scrubValue({ start: 90, steps: 50, size: 1, min: 0, max: 100 })).toBe(100);
    expect(scrubValue({ start: 10, steps: -50, size: 1, min: 0, max: 100 })).toBe(0);
    expect(scrubValue({ start: 10, steps: -50, size: 1 })).toBe(-40);
  });

  test("with wrap it goes round: one step past the highest is the lowest", () => {
    const turn = (start: number, steps: number) =>
      scrubValue({ start, steps, size: 1, min: 0, max: 359, wrap: true });
    expect(turn(350, 9)).toBe(359);
    expect(turn(350, 10)).toBe(0);
    expect(turn(350, 25)).toBe(15);
    expect(turn(5, -10)).toBe(355);
    expect(turn(0, -1)).toBe(359);
    expect(turn(0, 360)).toBe(0);
    expect(turn(0, -720)).toBe(0);
  });

  test("a clock wraps from 12 to 1", () => {
    expect(scrubValue({ start: 12, steps: 1, size: 1, min: 1, max: 12, wrap: true })).toBe(1);
    expect(scrubValue({ start: 1, steps: -1, size: 1, min: 1, max: 12, wrap: true })).toBe(12);
  });

  test("a fine step wraps by the base step", () => {
    const fine = (steps: number) =>
      scrubValue({ start: 359, steps, size: 0.1, step: 1, min: 0, max: 359, wrap: true });
    // Less than a step past the highest is the lowest, and a fine step still moves inside the range.
    expect(fine(0)).toBe(359);
    expect(fine(5)).toBe(0);
    expect(fine(-5)).toBe(358.5);
    expect(
      scrubValue({ start: 0.3, steps: -5, size: 0.1, step: 1, min: 0, max: 359, wrap: true }),
    ).toBe(359);
  });

  test("wrap needs both limits, and otherwise only holds", () => {
    expect(scrubValue({ start: 5, steps: 10, size: 1, max: 10, wrap: true })).toBe(10);
    expect(scrubValue({ start: 5, steps: -10, size: 1, min: 0, wrap: true })).toBe(0);
  });
});

describe("limit", () => {
  test("holds a value to the limits", () => {
    expect(limit(5, { min: 0, max: 3 })).toBe(3);
    expect(limit(-5, { min: 0, max: 3 })).toBe(0);
    expect(limit(2, { min: 0, max: 3 })).toBe(2);
    expect(limit(2, {})).toBe(2);
  });
});

describe("a key at an edge with wrap", () => {
  const edge = { min: 0, max: 359 };
  test("takes the value round at the highest and the lowest", () => {
    expect(wrapKey(359, 1, 1, edge)).toBe(0);
    expect(wrapKey(0, -1, 1, edge)).toBe(359);
    expect(wrapKey(355, 1, 10, { ...edge, step: 1 })).toBe(5);
  });

  test("leaves a key that stays inside to the field", () => {
    expect(wrapKey(100, 1, 1, edge)).toBeNull();
    expect(wrapKey(100, -1, 10, edge)).toBeNull();
  });

  test("needs both limits", () => {
    expect(wrapKey(1, 1, 1, { max: 1 })).toBeNull();
  });
});

describe("the stand-in cursor and the fill", () => {
  test("a position that leaves the window comes back on the other side", () => {
    expect(wrapPosition(1010, 1000)).toBe(10);
    expect(wrapPosition(-5, 1000)).toBe(995);
    expect(wrapPosition(500, 1000)).toBe(500);
    expect(wrapPosition(5, 0)).toBe(5);
  });

  test("the fill is where the value sits between the limits", () => {
    expect(fraction(50, 0, 100)).toBe(0.5);
    expect(fraction(-10, 0, 100)).toBe(0);
    expect(fraction(500, 0, 100)).toBe(1);
    expect(fraction(null, 0, 100)).toBe(0);
    expect(fraction(5, undefined, 100)).toBe(0);
    expect(fraction(5, 10, 10)).toBe(0);
  });
});
