// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  annularSectorPath,
  arcNotches,
  clamp01,
  computeArcLayout,
  fitSectorToDisc,
  interpolateGaugeHex,
  linearMetrics,
  linearNotches,
  zoneColorAt,
  zoneIndexAt,
  type GaugeZone,
} from "../../registry/okui/lib/gauge-chart-core";

const layout = (overrides: Partial<Parameters<typeof computeArcLayout>[0]> = {}) =>
  computeArcLayout({
    size: 400,
    rulerOptions: null,
    ringOptions: null,
    zones: undefined,
    zoneDisplay: "band",
    notchLengthPercent: 100,
    arcStyle: "notches",
    arcThickness: 0.035,
    needleTip: undefined,
    ...overrides,
  });

const arc = (activeNotches: number) =>
  arcNotches({
    count: 40,
    totalNotches: 40,
    startAngle: 135,
    endAngle: 405,
    spacing: 25,
    centerX: 200,
    centerY: 200,
    outerRadius: 168,
    innerRadius: 112,
    notchLength: 56,
    uniformWidth: false,
    activeNotches,
    colorAt: () => "red",
  });

const zones: GaugeZone[] = [
  { from: 0, to: 50, color: "green" },
  { from: 40, to: 100, color: "red" },
];

describe("gauge chart math", () => {
  test("values are clamped to the scale", () => {
    expect([clamp01(-1), clamp01(0.4), clamp01(3)]).toEqual([0, 0.4, 1]);
  });

  test("a color halfway between two", () => {
    expect(interpolateGaugeHex("#000000", "#ffffff", 0.5)).toBe("#808080");
  });

  test("an arc has one notch for each place, and the first ones are lit", () => {
    const notches = arc(10);
    expect(notches).toHaveLength(40);
    expect(notches.filter((notch) => notch.isActive)).toHaveLength(10);
    expect(notches[0]!.isActive).toBe(true);
    expect(notches.at(-1)!.isActive).toBe(false);
    for (const notch of notches) {
      expect(JSON.stringify(notch)).not.toContain("null");
    }
  });

  test("a line of notches stays inside its width", () => {
    const notches = linearNotches({
      ...linearMetrics(24, 100, true),
      totalNotches: 40,
      width: 400,
      spacing: 25,
      notchWidthPercent: 80,
      uniformWidth: true,
      activeNotches: 20,
      colorAt: () => "red",
    });
    expect(notches).toHaveLength(40);
    expect(notches.filter((notch) => notch.isActive)).toHaveLength(20);
    for (const notch of notches) {
      expect(notch.xCenter).toBeGreaterThanOrEqual(0);
      expect(notch.xCenter).toBeLessThanOrEqual(400);
    }
  });

  test("a later zone wins where two overlap, and a percent outside every zone has none", () => {
    expect(zoneIndexAt(zones, 45)).toBe(1);
    expect(zoneIndexAt(zones, 20)).toBe(0);
    expect(zoneIndexAt([zones[0]!], 80)).toBe(-1);
    expect(zoneColorAt(zones, 0.2)).toBe("green");
    expect(zoneColorAt(undefined, 0.2)).toBeUndefined();
  });

  test("layers around the track make it smaller", () => {
    const bare = layout();
    expect(bare.outerRadius).toBe(168);
    expect(bare.showZoneBand).toBe(false);
    const full = layout({
      zones,
      ringOptions: {},
      rulerOptions: { position: "outside" },
    });
    expect(full.showZoneBand).toBe(true);
    expect(full.outerRadius).toBeLessThan(bare.outerRadius);
    expect(full.ringRadius).toBeGreaterThan(full.outerRadius);
    expect(full.zoneBandRadius).toBeGreaterThan(full.ringRadius);
  });

  test("a needle stops inside the track unless it is told otherwise", () => {
    expect(layout().needleReach).toBeLessThan(layout().innerRadius);
    expect(layout({ needleTip: "outer" }).needleReach).toBe(layout().outerRadius);
  });

  test("a sector starts where the center disc ends", () => {
    const fitted = fitSectorToDisc({}, { radius: 0.19, strokeWidth: 4 }, 400, 160);
    expect(fitted?.innerRadius).toBeCloseTo((400 * 0.19 + 2) / 160);
    expect(fitSectorToDisc(null, {}, 400, 160)).toBeNull();
    expect(annularSectorPath(200, 200, 160, 80, 135, 270)).not.toContain("NaN");
  });
});
