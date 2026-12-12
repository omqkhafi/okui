// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { BackgroundLayer } from "../../registry/okui/components/chart-background";
import { DitherPattern } from "../../registry/okui/components/chart-dither";
import {
  PatternPreset,
  PatternTile,
  renderPatternPreset,
} from "../../registry/okui/components/chart-patterns";
import {
  PATTERN_PRESET_IDS,
  PATTERN_PRESETS,
  areaDitherPath,
  arcProgress,
  barDitherPath,
  bayerMatrix,
  clockAngle,
  ditherFieldPath,
  ditherThreshold,
  fadeMaskStops,
  patternPresetArt,
  patternPresetTileSize,
  rampDensity,
  resolveDither,
  resolvePatternPresetId,
  shapeDensity,
} from "../../registry/okui/lib/chart-fills";

const cells = (d: string) => (d.match(/M/g) ?? []).length;

describe("pattern presets", () => {
  test("none comes first and every other preset has art in a square tile", () => {
    expect(PATTERN_PRESET_IDS[0]).toBe("none");
    expect(PATTERN_PRESETS.length).toBe(PATTERN_PRESET_IDS.length - 1);
    for (const preset of PATTERN_PRESETS) {
      const art = patternPresetArt(preset.id);
      expect(art).not.toBeNull();
      expect(art?.size).toBe(preset.size);
      expect(Boolean(art?.fill) !== Boolean(art?.stroke)).toBe(true);
    }
  });

  test("sparse presets double the 6px tile and dense ones halve it", () => {
    expect(patternPresetTileSize("diagonal-up")).toBe(6);
    expect(patternPresetTileSize("diagonal-up-sparse")).toBe(12);
    expect(patternPresetTileSize("vertical-dense")).toBe(3);
    expect(patternPresetTileSize("diagonal-up", 2)).toBe(12);
  });

  test("an unknown id is none, and none draws nothing", () => {
    expect(resolvePatternPresetId("nope")).toBe("none");
    expect(resolvePatternPresetId(undefined)).toBe("none");
    expect(patternPresetArt("none")).toBeNull();
    expect(renderPatternPreset("none", "p")).toBeNull();
    expect(renderToStaticMarkup(<PatternPreset id="p" preset="none" />)).toBe("");
  });

  test("a preset renders a pattern with its id, color, scale and background", () => {
    const out = renderToStaticMarkup(
      <svg>
        <PatternPreset
          id="stripes"
          preset="diagonal-up"
          color="red"
          scale={2}
          tileBackground="blue"
          opacity={0.4}
        />
      </svg>,
    );
    expect(out).toContain('id="stripes"');
    expect(out).toContain('width="12"');
    expect(out).toContain("color:red");
    expect(out).toContain('fill="blue"');
    expect(out).toContain('opacity="0.4"');
    expect(out).toContain('stroke="currentColor"');
  });

  test("a preset takes the text color unless told otherwise", () => {
    const out = renderToStaticMarkup(
      <svg>
        <PatternPreset id="a" preset="dots" />
      </svg>,
    );
    expect(out).toContain("color:var(--foreground)");
  });

  test("a tile wraps artwork in a square pattern", () => {
    const out = renderToStaticMarkup(
      <svg>
        <PatternTile id="plus" size={12} scale={2}>
          <path d="M1 1h2v2z" fill="currentColor" />
        </PatternTile>
      </svg>,
    );
    expect(out).toContain('viewBox="0 0 12 12"');
    expect(out).toContain('width="24"');
  });
});

describe("dither core", () => {
  test("a Bayer matrix holds each threshold once, between 0 and 1", () => {
    for (const n of [2, 4, 8] as const) {
      const flat = bayerMatrix(n).flat();
      expect(flat.length).toBe(n * n);
      expect(new Set(flat).size).toBe(n * n);
      expect(Math.min(...flat)).toBeGreaterThan(0);
      expect(Math.max(...flat)).toBeLessThan(1);
    }
  });

  test("thresholds repeat with the matrix and negative cells wrap", () => {
    expect(ditherThreshold(9, 8, 8)).toBe(ditherThreshold(1, 0, 8));
    expect(ditherThreshold(-1, -1, 4)).toBe(ditherThreshold(3, 3, 4));
  });

  test("density is clamped, gamma shapes it and a ramp runs between its ends", () => {
    expect(shapeDensity(2)).toBe(1);
    expect(shapeDensity(-1)).toBe(0);
    expect(shapeDensity(0.5, 2)).toBe(0.25);
    expect(rampDensity(0, 1, 0)).toBe(1);
    expect(rampDensity(1, 1, 0)).toBe(0);
    expect(rampDensity(0.5, 0, 1)).toBe(0.5);
    expect(rampDensity(5, 0, 1)).toBe(1);
  });

  test("a field is empty at density 0, full at 1, and roughly the density between", () => {
    const field = (density: number) =>
      ditherFieldPath({ x: 0, y: 0, width: 80, height: 80, cell: 2, density: () => density });
    expect(field(0)).toBe("");
    expect(cells(field(1))).toBe(40 * 40);
    const half = cells(field(0.5));
    expect(half).toBeGreaterThan(40 * 40 * 0.45);
    expect(half).toBeLessThan(40 * 40 * 0.55);
  });

  test("a field of no size is empty, and a gap shrinks the cells", () => {
    expect(ditherFieldPath({ x: 0, y: 0, width: 0, height: 10, cell: 3, density: () => 1 })).toBe(
      "",
    );
    expect(
      ditherFieldPath({ x: 0, y: 0, width: 3, height: 3, cell: 3, gap: 1, density: () => 1 }),
    ).toBe("M0 0h2v2h-2z");
  });

  test("the grid is anchored at 0, 0 so neighbouring fields agree", () => {
    const density = () => 0.5;
    const whole = ditherFieldPath({ x: 0, y: 0, width: 60, height: 30, cell: 3, density });
    const left = ditherFieldPath({ x: 0, y: 0, width: 30, height: 30, cell: 3, density });
    const right = ditherFieldPath({ x: 30, y: 0, width: 30, height: 30, cell: 3, density });
    expect(cells(left) + cells(right)).toBe(cells(whole));
  });

  test("the options resolve with defaults, a number floor and a clamped tint", () => {
    expect(resolveDither(undefined)).toBeNull();
    expect(resolveDither(false)).toBeNull();
    expect(resolveDither(true)).toEqual({
      cell: 3,
      gap: 0,
      gamma: 1,
      matrix: 8,
      tint: 0.1,
      color: undefined,
    });
    expect(resolveDither({ cell: 0, tint: 4, matrix: 4 })).toMatchObject({
      cell: 1,
      tint: 1,
      matrix: 4,
    });
  });

  test("angles run clockwise from 12 o'clock", () => {
    expect(clockAngle(0, -1)).toBeCloseTo(0);
    expect(clockAngle(1, 0)).toBeCloseTo(Math.PI / 2);
    expect(clockAngle(0, 1)).toBeCloseTo(Math.PI);
    expect(clockAngle(-1, 0)).toBeCloseTo((Math.PI * 3) / 2);
    expect(arcProgress(Math.PI, 0, Math.PI * 2)).toBeCloseTo(0.5);
    expect(arcProgress(1, 1, 0)).toBe(0);
  });
});

describe("area and bar dither", () => {
  const points = [
    { x: 0, y: 20, y0: 100 },
    { x: 50, y: 20, y0: 100 },
    { x: 100, y: 60, y0: 100 },
  ];

  test("an area dither has more cells near the line than near the baseline", () => {
    const d = areaDitherPath(points, { width: 100, cell: 2, relative: 1 });
    const rows = [...d.matchAll(/M([\d.-]+) ([\d.-]+)h/g)].map((m) => Number(m[2]));
    const near = rows.filter((y) => y < 40).length;
    const far = rows.filter((y) => y >= 80).length;
    expect(near).toBeGreaterThan(far);
    expect(far).toBeGreaterThan(0);
  });

  test("with relative 1 the cells right under the line are all solid", () => {
    const d = areaDitherPath(
      [
        { x: 0, y: 10, y0: 60 },
        { x: 40, y: 10, y0: 60 },
      ],
      {
        width: 40,
        cell: 2,
        relative: 1,
      },
    );
    // The first row under the line, at y 10 to 12, has a cell in every column.
    const first = [...d.matchAll(/M([\d.-]+) 10h/g)].length;
    expect(first).toBe(20);
  });

  test("an area needs two points and a width", () => {
    expect(areaDitherPath([points[0]!], { width: 10, cell: 2 })).toBe("");
    expect(areaDitherPath(points, { width: 0, cell: 2 })).toBe("");
  });

  test("a bar dither is solid at the value end and gone at the base", () => {
    const bar = { x: 0, y: 0, width: 12, height: 60, dense: "top" as const };
    const d = barDitherPath(bar, { cell: 2 });
    const ys = [...d.matchAll(/M[\d.-]+ ([\d.-]+)h/g)].map((m) => Number(m[1]));
    expect(ys.filter((y) => y < 6).length).toBeGreaterThan(ys.filter((y) => y >= 50).length);
    const flipped = barDitherPath({ ...bar, dense: "bottom" }, { cell: 2 });
    const fy = [...flipped.matchAll(/M[\d.-]+ ([\d.-]+)h/g)].map((m) => Number(m[1]));
    expect(fy.filter((y) => y >= 54).length).toBeGreaterThan(fy.filter((y) => y < 6).length);
    expect(barDitherPath({ ...bar, width: 0 }, { cell: 2 })).toBe("");
  });

  test("a horizontal bar is dense on the side its value end is on", () => {
    const bar = { x: 0, y: 0, width: 60, height: 12, dense: "end" as const };
    const d = barDitherPath(bar, { cell: 2 });
    const xs = [...d.matchAll(/M([\d.-]+) [\d.-]+h/g)].map((m) => Number(m[1]));
    expect(xs.filter((x) => x >= 54).length).toBeGreaterThan(xs.filter((x) => x < 6).length);
  });
});

describe("DitherPattern", () => {
  test("a linear pattern is one pattern of cells in the ink", () => {
    const out = renderToStaticMarkup(
      <svg>
        <DitherPattern id="d" color="red" width={90} height={60} cell={3} />
      </svg>,
    );
    expect(out).toContain('id="d"');
    expect(out).toContain('data-slot="dither-pattern"');
    expect(out).toContain('fill="red"');
    expect(out).toContain("crispEdges");
  });

  test("colors give one pattern each, with an index on the id", () => {
    const out = renderToStaticMarkup(
      <svg>
        <DitherPattern id="p" kind="radial" radius={40} colors={["red", "blue", "green"]} />
      </svg>,
    );
    for (const id of ["p-0", "p-1", "p-2"]) expect(out).toContain(`id="${id}"`);
    expect(out).toContain('id="p-mask"');
  });

  test("a flat pattern of density 0 has no cells", () => {
    const out = renderToStaticMarkup(
      <svg>
        <DitherPattern id="f" kind="flat" from={0} />
      </svg>,
    );
    expect(out).toContain('d=""');
  });
});

describe("background fade", () => {
  test("the mask is clear at both ends and solid between, at most 45% per edge", () => {
    expect(fadeMaskStops(10)).toEqual([
      { offset: "0%", opacity: 0 },
      { offset: "10%", opacity: 1 },
      { offset: "90%", opacity: 1 },
      { offset: "100%", opacity: 0 },
    ]);
    expect(fadeMaskStops(99)[1]?.offset).toBe("45%");
    expect(fadeMaskStops(-5)[1]?.offset).toBe("0%");
  });
});

describe("BackgroundLayer", () => {
  const html = (props: Partial<Parameters<typeof BackgroundLayer>[0]> = {}) =>
    renderToStaticMarkup(
      <svg>
        <BackgroundLayer width={200} height={100} {...props} />
      </svg>,
    );

  test("it fills the plot with the pattern behind a mask, hidden from assistive technology", () => {
    const out = html();
    expect(out).toContain('aria-hidden="true"');
    expect(out).toContain("<pattern");
    expect(out).toContain('width="200"');
    expect(out).toContain("mask=");
  });

  test("with both fades off there is no mask, and one fade is one mask", () => {
    expect(html({ fadeInline: false, fadeBlock: false })).not.toContain("<mask");
    expect((html({ fadeBlock: false }).match(/<mask/g) ?? []).length).toBe(1);
    expect((html().match(/<mask/g) ?? []).length).toBe(3);
  });

  test("none, no fill and no size draw nothing", () => {
    expect(html({ pattern: "none" })).not.toContain("chart-background");
    expect(html({ showFill: false })).not.toContain("chart-background");
    expect(html({ width: 0 })).not.toContain("chart-background");
  });
});
