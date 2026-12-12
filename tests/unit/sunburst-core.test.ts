// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  applyHoverGrow,
  arcPath,
  buildArcs,
  buildHoverGrowTargets,
  buildSunburstEnterTiming,
  geometryFor,
  isOnHoverPath,
  maxHoverSegmentThickness,
  opacityForRelativeDepth,
  ringArcs,
  stepArc,
  sumValues,
  sunburstKeyStep,
  transitionGeometry,
  type SunburstNode,
} from "@/lib/okui/sunburst-core";

const data: SunburstNode = {
  name: "Revenue",
  children: [
    {
      name: "Product",
      children: [{ name: "Enterprise", children: [{ name: "Direct", value: 30 }] }],
    },
    {
      name: "Services",
      children: [
        { name: "Consulting", value: 45 },
        { name: "Support", value: 25 },
      ],
    },
  ],
};
const layout = buildArcs(data);
const arc = (name: string) => layout.arcs.find((entry) => entry.name === name)!;
const focus = (id: string) => layout.focusById.get(id)!;
const root = focus("Revenue");

describe("the arcs", () => {
  test("a parent is the sum of its children and takes that share of the turn", () => {
    expect(sumValues(data)).toBe(100);
    expect(layout.total).toBe(100);
    expect(layout.maxDepth).toBe(3);
    expect(arc("Product").a1 - arc("Product").a0).toBeCloseTo(0.3 * 2 * Math.PI);
    expect(arc("Services").a0).toBeCloseTo(arc("Product").a1);
  });

  test("the trail holds every level of the path", () => {
    expect(arc("Direct").trail).toEqual(["Revenue", "Product", "Enterprise", "Direct"]);
    expect(arc("Direct").id).toBe("Revenue / Product / Enterprise / Direct");
  });

  test("every arc under a category takes its index", () => {
    expect(arc("Direct").categoryIndex).toBe(0);
    expect(arc("Support").categoryIndex).toBe(1);
  });
});

describe("zoom", () => {
  test("a focused node takes the whole turn and its parts share it", () => {
    const consulting = geometryFor(arc("Consulting"), focus("Revenue / Services"), 3, 100)!;
    const support = geometryFor(arc("Support"), focus("Revenue / Services"), 3, 100)!;
    expect(support.a1 - consulting.a0).toBeCloseTo(2 * Math.PI);
    expect(consulting.innerR).toBeGreaterThan(0);
    expect(geometryFor(arc("Product"), focus("Revenue / Services"), 3, 100)).toBeNull();
  });

  test("an arc outside the new focus collapses to a point", () => {
    const end = transitionGeometry(arc("Direct"), root, focus("Revenue / Services"), 3, 100, 1)!;
    expect(end.outerR - end.innerR).toBeCloseTo(0);
    expect(arcPath(end, 1)).toBeNull();
  });
});

describe("hover", () => {
  test("only the path from the root to the arc grows, within one expanded ring", () => {
    const targets = buildHoverGrowTargets(
      layout.arcs,
      arc("Enterprise"),
      root,
      3,
      100,
      8,
      isOnHoverPath,
    );
    expect([...targets.keys()]).toEqual([arc("Product").id, arc("Enterprise").id]);
    const thickness = maxHoverSegmentThickness(3, 100, 8);
    const base = geometryFor(arc("Direct"), root, 3, 100)!;
    const moved = applyHoverGrow(base, arc("Direct").id, (id) => targets.get(id) ?? 0, thickness);
    expect(moved.innerR).toBeGreaterThan(base.innerR);
    expect(moved.outerR - moved.innerR).toBeLessThanOrEqual(thickness + 1e-9);
  });

  test("outer rings are more transparent, down to a floor", () => {
    expect(opacityForRelativeDepth(1)).toBe(1);
    expect(opacityForRelativeDepth(2)).toBeCloseTo(0.85);
    expect(opacityForRelativeDepth(9)).toBe(0.45);
  });
});

test("the reveal is staggered ring by ring, then round the ring", () => {
  const { segmentDelays, maxDelay } = buildSunburstEnterTiming(layout.arcs);
  expect(segmentDelays.get(arc("Product").id)!.delay).toBe(0);
  expect(segmentDelays.get(arc("Services").id)!.delay).toBeCloseTo(0.08);
  expect(segmentDelays.get(arc("Enterprise").id)!.delay).toBeCloseTo(0.12);
  expect(segmentDelays.get(arc("Support").id)!.delay).toBeCloseTo(0.28);
  expect(maxDelay).toBeCloseTo(0.28);
});

describe("keyboard", () => {
  test("the arrow toward the end of the line goes on round the ring", () => {
    expect(sunburstKeyStep("ArrowRight", false)).toBe("next");
    expect(sunburstKeyStep("ArrowLeft", true)).toBe("next");
    expect(sunburstKeyStep("ArrowRight", true)).toBe("previous");
    expect(sunburstKeyStep("ArrowDown", true)).toBe("child");
    expect(sunburstKeyStep("x", false)).toBeNull();
  });

  test("it starts on the inner ring, wraps and moves between rings", () => {
    const first = stepArc(layout.arcs, root, null, "next")!;
    expect(first.name).toBe("Product");
    expect(stepArc(layout.arcs, root, first, "previous")!.name).toBe("Services");
    const enterprise = stepArc(layout.arcs, root, first, "child")!;
    expect(enterprise.name).toBe("Enterprise");
    expect(stepArc(layout.arcs, root, enterprise, "parent")).toBe(first);
    expect(stepArc(layout.arcs, root, first, "parent")).toBe(first);
  });

  test("under a focus only its own rings are walked", () => {
    const services = focus("Revenue / Services");
    expect(ringArcs(layout.arcs, services, 2).map((entry) => entry.name)).toEqual([
      "Consulting",
      "Support",
    ]);
    expect(stepArc(layout.arcs, services, arc("Product"), "next")!.name).toBe("Consulting");
  });
});
