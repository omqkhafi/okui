// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { feature } from "topojson-client";

import {
  ChoroplethChart,
  ChoroplethFeature as ChoroplethFeatureLayer,
} from "../../registry/okui/components/choropleth-chart";
import {
  cameraTransform,
  type ChoroplethFeature,
  createChoroplethMercator,
  createRegionNames,
  dotFadeStops,
  dotPath,
  featureAnchor,
  fitChoroplethMercator,
  frameFeature,
  isoRegionCode,
  mainland,
  markerShapePath,
  projectFeaturePaths,
  projectPoint,
  signedYaw,
  stepChoroplethTarget,
  viewportFadeStops,
} from "../../registry/okui/lib/choropleth-chart-core";
import {
  advanceDragGesture,
  applyMatrixToPoint,
  choroplethWheelDelta,
  constrainScale,
  createDragGesture,
  identityMatrix,
  inverseMatrix,
  matrixToString,
  scaleMatrixAroundPoint,
} from "../../registry/okui/lib/choropleth-zoom-matrix";

const atlas = await Bun.file(
  `${import.meta.dir}/../../node_modules/world-atlas/countries-110m.json`,
).json();
const world = feature(atlas, atlas.objects.countries) as unknown as {
  features: ChoroplethFeature[];
};
const country = (name: string) => world.features.find((f) => f.properties.name === name)!;

const mercator = createChoroplethMercator({ scale: 100, translate: [400, 250], center: [0, 20] });

describe("projection", () => {
  test("paths and points carry three decimals at most, so they read the same everywhere", () => {
    const paths = projectFeaturePaths(mercator, world.features);
    expect(paths).toHaveLength(177);
    expect(paths.filter(Boolean)).toHaveLength(177);
    expect(paths.join("")).not.toMatch(/\d\.\d{4}/);
    for (const value of projectPoint(mercator, [-0.13, 51.51])!) {
      expect(String(value)).not.toMatch(/\.\d{4}/);
    }
  });

  test("the map is not mirrored: west is left and north is up", () => {
    const london = projectPoint(mercator, [-0.13, 51.51])!;
    const tokyo = projectPoint(mercator, [139.69, 35.69])!;
    expect(london[0]).toBeLessThan(tokyo[0]);
    expect(london[1]).toBeLessThan(tokyo[1]);
  });

  test("a country is framed by its largest piece of land, not by its overseas parts", () => {
    const france = country("France");
    const [x, y] = featureAnchor(mercator, france)!;
    const paris = projectPoint(mercator, [2.35, 48.85])!;
    expect(Math.hypot(x - paris[0], y - paris[1])).toBeLessThan(8);
    expect(mainland(france).geometry.type).toBe("Polygon");
  });

  test("the camera frames a country with room round it, up to its limit", () => {
    const view = frameFeature(mercator, country("Belgium"), 800, 450, 6)!;
    expect(view.k).toBe(6);
    const russia = frameFeature(mercator, country("Russia"), 800, 450, 6)!;
    expect(russia.k).toBeLessThan(2);
  });

  test("the camera at rest writes no transform, and a flight centers its target", () => {
    expect(cameraTransform({ cx: 400, cy: 225, k: 1 }, 800, 450)).toBe("");
    expect(cameraTransform({ cx: 100, cy: 50, k: 4 }, 800, 450)).toBe("translate(0 25) scale(4)");
    expect(signedYaw("west", 18)).toBe(18);
    expect(signedYaw("east", 18)).toBe(-18);
    expect(signedYaw("flat", 18)).toBe(0);
    expect(viewportFadeStops(12, false).every((stop) => stop.opacity === 1)).toBe(true);
    expect(viewportFadeStops(12, true)[0]!.opacity).toBe(0);
  });
});

describe("dots and markers", () => {
  // The lattice itself reads an image, so the browser spec covers it.
  test("a dot is one point, drawn whole by a round cap, and the field fades at its edges", () => {
    expect(dotPath(1, 2)).toBe("M1 2h0");
    expect(dotFadeStops(80)[1]!.offset).toBe("45%");
    expect(dotFadeStops(12)[0]!.opacity).toBe(0);
  });

  test("each shape of a marker is a path", () => {
    for (const shape of ["circle", "triangle", "square", "diamond", "pin"] as const) {
      expect(markerShapePath(shape, 5)).toMatch(/^M/);
      expect(markerShapePath(shape, 5)).not.toContain("NaN");
    }
  });
});

describe("country codes and names", () => {
  test("the numeric ids of the common world map give codes and localized names", () => {
    const english = createRegionNames("en", { PS: "Palestine", CN: "China" });
    const arabic = createRegionNames("ar", { PS: "فلسطين", CN: "الصين" });
    expect(english(isoRegionCode(country("France"))!)).toBe("France");
    expect(arabic(isoRegionCode(country("France"))!)).toBe("فرنسا");
    expect(english(isoRegionCode(country("China"))!)).toBe("China");
    expect(arabic(isoRegionCode(country("Palestine"))!)).toBe("فلسطين");
    const uncoded = world.features.filter((f) => !isoRegionCode(f));
    expect(uncoded.map((f) => f.properties.name).sort()).toEqual([
      "Kosovo",
      "N. Cyprus",
      "Somaliland",
    ]);
    for (const f of world.features) {
      const code = isoRegionCode(f);
      if (code) expect(arabic(code)).toMatch(/\p{Script=Arabic}/u);
    }
  });

  test("an iso_a2 property wins, and an id that is not an ISO number is left alone", () => {
    const shape = country("France");
    expect(isoRegionCode({ ...shape, properties: { iso_a2: "DE" } })).toBe("DE");
    expect(isoRegionCode({ ...shape, id: "06", properties: {} })).toBeUndefined();
    expect(isoRegionCode({ ...shape, id: 6, properties: {} })).toBeUndefined();
  });
});

describe("arrow keys", () => {
  const at = (key: string, x: number, y: number) => ({ key, x, y, name: key });
  const targets = [at("c", 100, 100), at("w", 40, 104), at("e", 160, 96), at("s", 104, 170)];

  test("a step goes to the nearest place that way, and nowhere when there is none", () => {
    expect(stepChoroplethTarget(targets, "c", "left")?.key).toBe("w");
    expect(stepChoroplethTarget(targets, "c", "right")?.key).toBe("e");
    expect(stepChoroplethTarget(targets, "c", "down")?.key).toBe("s");
    expect(stepChoroplethTarget(targets, "w", "left")).toBeNull();
    expect(stepChoroplethTarget(targets, "missing", "left")).toBeNull();
  });
});

describe("drag and wheel zoom", () => {
  test("zoom keeps the point under it still, and the matrix inverts", () => {
    const zoomed = scaleMatrixAroundPoint(
      identityMatrix(),
      { scaleX: 2, scaleY: 2, point: { x: 100, y: 50 } },
      800,
      450,
    );
    expect(applyMatrixToPoint(zoomed, { x: 100, y: 50 })).toEqual({ x: 100, y: 50 });
    const back = applyMatrixToPoint(inverseMatrix(zoomed), { x: 100, y: 50 });
    expect(back).toEqual({ x: 100, y: 50 });
    expect(matrixToString(identityMatrix())).toBe("matrix(1, 0, 0, 1, 0, 0)");
  });

  test("a step past the limits is refused", () => {
    const next = scaleMatrixAroundPoint(
      identityMatrix(),
      { scaleX: 10, scaleY: 10, point: { x: 0, y: 0 } },
      800,
      450,
    );
    const kept = constrainScale(next, identityMatrix(), {
      scaleXMin: 0.5,
      scaleXMax: 4,
      scaleYMin: 0.5,
      scaleYMax: 4,
    });
    expect(kept).toEqual(identityMatrix());
  });

  test("the wheel zooms in up and out down", () => {
    expect(choroplethWheelDelta({ deltaY: -1 } as WheelEvent).scaleX).toBeGreaterThan(1);
    expect(choroplethWheelDelta({ deltaY: 1 } as WheelEvent).scaleX).toBeLessThan(1);
  });

  test("a press becomes a drag only after three pixels", () => {
    const gesture = createDragGesture({ pointerId: 1, clientX: 0, clientY: 0 });
    expect(advanceDragGesture(gesture, 1, 0)).toBe("none");
    expect(advanceDragGesture(gesture, 8, 0)).toBe("first");
    expect(advanceDragGesture(gesture, 9, 0)).toBe("move");
  });
});

describe("server render", () => {
  test("no country name is in the markup, so a server and a browser cannot disagree on one", () => {
    const props = {
      data: { type: "FeatureCollection", features: world.features },
      locale: "ar",
      "aria-label": "map",
    } as Parameters<typeof ChoroplethChart>[0];
    const html = renderToStaticMarkup(
      createElement(ChoroplethChart, props, createElement(ChoroplethFeatureLayer)),
    );
    expect(html).toContain('data-slot="choropleth-chart"');
    expect(html).not.toContain("France");
    expect(html).not.toContain("فرنسا");
  });
});

describe("the default framing", () => {
  test("shows every country north of Antarctica inside the plot", () => {
    const { scale, translate } = fitChoroplethMercator(world.features, [
      [0, 0],
      [608, 342],
    ]);
    const { projection } = createChoroplethMercator({ scale, translate, center: [0, 0] });
    const [, north] = projection([0, 83.6])!;
    const [, south] = projection([0, -55.5])!;
    const [west] = projection([-179.9, 0])!;
    const [east] = projection([179.9, 0])!;
    expect(north).toBeGreaterThanOrEqual(-0.5);
    expect(south).toBeLessThanOrEqual(342.5);
    expect(west).toBeGreaterThanOrEqual(-0.5);
    expect(east).toBeLessThanOrEqual(608.5);
  });
});
