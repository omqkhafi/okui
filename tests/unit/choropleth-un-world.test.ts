// SPDX-License-Identifier: Apache-2.0
// The world the Choropleth examples draw follows United Nations maps. These points pin it.
import { describe, expect, test } from "bun:test";
import { geoArea, geoContains } from "d3-geo";
import { join } from "node:path";

import { type CountryTopology, toUnWorld } from "../../content/examples/choropleth-chart/un-world";

const atlas = (await Bun.file(
  join(import.meta.dir, "../../node_modules/world-atlas/countries-50m.json"),
).json()) as CountryTopology;

const world = toUnWorld(atlas, { siachen: "Siachen" });
const names = world.countries.features.map((feature) => feature.properties.name!);
const at = (point: [number, number]) =>
  world.countries.features
    .filter((feature) => geoContains(feature, point))
    .map((feature) => feature.properties.name);

/** Whether a dashed line passes within this many degrees of a point. */
const dashedNear = ([lon, lat]: [number, number], within = 0.2) =>
  world.dashed.coordinates.some((line) =>
    line.some((point) => Math.hypot(point[0]! - lon, point[1]! - lat) <= within),
  );

describe("the world of the examples, as United Nations maps draw it", () => {
  test.each([
    ["the Golan is Syrian: Katzrin", [35.69, 32.99], "Syria"],
    ["the Golan is Syrian: Majdal Shams", [35.77, 33.27], "Syria"],
    ["the Golan is Syrian: Quneitra", [35.82, 33.13], "Syria"],
    ["west of the Jordan stays outside it: Tiberias", [35.53, 32.79], "Israel"],
    ["west of the Jordan stays outside it: Kiryat Shmona", [35.57, 33.21], "Israel"],
    ["Crimea is Ukrainian: Simferopol", [34.1, 44.95], "Ukraine"],
    ["Crimea is Ukrainian: Sevastopol", [33.52, 44.6], "Ukraine"],
    ["Gaza is Palestinian", [34.45, 31.5], "Palestine"],
    ["the West Bank is Palestinian", [35.2, 31.9], "Palestine"],
    ["Western Sahara: Laayoune", [-13.2, 27.15], "W. Sahara"],
    ["Western Sahara: Dakhla", [-15.93, 23.72], "W. Sahara"],
    ["Western Sahara: Smara", [-11.67, 26.74], "W. Sahara"],
    ["north of its parallel is Morocco", [-10, 28.2], "Morocco"],
    ["Taiwan is part of China", [121.0, 23.9], "China"],
    ["Somaliland is part of Somalia", [44.06, 9.56], "Somalia"],
    ["the north of Cyprus is part of Cyprus", [33.36, 35.25], "Cyprus"],
    ["Kosovo is inside Serbia", [21.17, 42.66], "Serbia"],
  ] as const)("%s", (_, point, country) => {
    expect(at([...point])).toEqual([country]);
  });

  test("the areas drawn as part of another have no shape or row of their own", () => {
    for (const name of ["Taiwan", "Somaliland", "N. Cyprus", "Kosovo", "Br. Indian Ocean Ter."]) {
      expect(names).not.toContain(name);
    }
    expect(new Set(names).size).toBe(names.length);
    expect(names).toContain("Siachen");
  });

  test("Gaza is a shape of its own beside the West Bank", () => {
    const palestine = world.countries.features.find((f) => f.properties.name === "Palestine")!;
    expect(palestine.geometry.type).toBe("MultiPolygon");
    expect((palestine.geometry as { coordinates: unknown[] }).coordinates).toHaveLength(2);
  });

  test("Western Sahara ends at 27 degrees 40 minutes north, with a solid line", () => {
    const sahara = world.countries.features.find((f) => f.properties.name === "W. Sahara")!;
    const rings = (sahara.geometry as { coordinates: number[][][][] }).coordinates.flat();
    expect(Math.max(...rings.flat().map((point) => point[1]!))).toBeCloseTo(27 + 40 / 60, 6);
    expect(dashedNear([-11, 27 + 40 / 60], 0.5)).toBe(false);
  });

  test.each([
    ["the armistice line round the West Bank", [35.0, 31.4]],
    ["the Line of Control", [74.0, 34.0]],
    ["the line in Aksai Chin", [78.8, 34.0]],
    ["between Sudan and South Sudan", [29, 9.7]],
    ["the Ilemi triangle", [34.6, 4.85]],
    ["the Horn of Africa", [45, 5.5]],
    ["between Kosovo and the rest of Serbia", [20.9, 43.2]],
    ["between the two Koreas", [127.2, 38.3]],
  ] as const)("dashes %s", (_, point) => {
    expect(dashedNear([...point], 0.6)).toBe(true);
  });

  test("every shape is wound the right way and has an edge", () => {
    for (const feature of world.countries.features) {
      expect([feature.properties.name, geoArea(feature) < 2 * Math.PI]).toEqual([
        feature.properties.name,
        true,
      ]);
      expect(geoArea(feature)).toBeGreaterThan(0);
    }
  });
});
