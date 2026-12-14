// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { waveGeometry, Wave } from "@/components/okui/wave";

const corners = (width: number, height: number) =>
  [
    [0, 0],
    [width, 0],
    [0, height],
    [width, height],
  ] as const;

describe("Wave", () => {
  test("at rest it is the one screen, with no wave and nothing hidden from a reader", () => {
    const html = renderToStaticMarkup(<Wave screen="a">Review</Wave>);
    expect(html).toContain("Review");
    expect(html).toContain('data-type="vertical"');
    expect(html).toContain('data-tone="colorful"');
    expect(html).not.toContain("data-running");
    expect(html).not.toContain("inert");
  });

  test("every type starts short of the box and ends past all of it", () => {
    for (const type of ["vertical", "horizontal", "diagonal", "center"] as const) {
      const { center, from, to } = waveGeometry(type, 400, 300, { x: 320, y: 260 });
      expect(from).toBeLessThan(to);
      for (const [x, y] of corners(400, 300)) {
        expect(Math.hypot(center.x - x, center.y - y)).toBeLessThan(to);
      }
    }
  });

  // The wave runs away from the press, so a mirrored layout needs no setting of its own.
  test("the front comes from the side that was pressed", () => {
    expect(waveGeometry("vertical", 400, 300, { x: 200, y: 280 }).center.y).toBeGreaterThan(300);
    expect(waveGeometry("vertical", 400, 300, { x: 200, y: 20 }).center.y).toBeLessThan(0);
    expect(waveGeometry("horizontal", 400, 300, { x: 380, y: 150 }).center.x).toBeGreaterThan(400);
    expect(waveGeometry("horizontal", 400, 300, { x: 20, y: 150 }).center.x).toBeLessThan(0);
    expect(waveGeometry("center", 400, 300, { x: 90, y: 40 })).toMatchObject({
      center: { x: 90, y: 40 },
      from: 0,
    });
  });
});
