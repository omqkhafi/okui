// SPDX-License-Identifier: Apache-2.0

// The world the examples draw, with its boundaries as United Nations maps show them. It reshapes
// the public domain country shapes of `world-atlas`; the chart itself ships no map. The designations
// and boundaries imply no endorsement.

import type { FeatureCollection, Geometry, MultiLineString, Position } from "geojson";
import * as React from "react";
import { merge, mesh } from "topojson-client";

import { useChoropleth } from "@/components/okui/choropleth-chart";

type Properties = { name?: string };
export type CountryTopology = Parameters<typeof merge>[0];
/** A country of the atlas: a polygon or a set of polygons, as indexes of shared edges. */
type Shape = Extract<Parameters<typeof merge>[1], unknown[]>[number] & {
  id?: string;
  properties: Properties;
};

const shapesOf = (topology: CountryTopology) =>
  (topology.objects.countries as unknown as { geometries: Shape[] }).geometries;

export type UnWorld = {
  countries: FeatureCollection<Geometry, Properties>;
  /** The boundaries whose status is not settled, and the lines that are not international ones. */
  dashed: MultiLineString;
};

/** A shape whose land is drawn as part of another: it keeps no outline and no row of its own. */
const PART_OF: Readonly<Record<string, string>> = {
  Taiwan: "China",
  Somaliland: "Somalia",
  "N. Cyprus": "Cyprus",
  Kosovo: "Serbia",
  "Br. Indian Ocean Ter.": "Mauritius",
  "Indian Ocean Ter.": "Australia",
  "Ashmore and Cartier Is.": "Australia",
};

/** The northern limit of Western Sahara, 27 degrees 40 minutes north. */
const SAHARA_PARALLEL = 27 + 40 / 60;

// The Golan. The data draws the line of 1974 as the edge of Israel; UN maps keep the international
// boundary down the upper Jordan and the east shore of Lake Tiberias. The first and the last point
// are points the data already has, on the boundaries with Lebanon and with Jordan.
const GOLAN_WEST: Position[] = [
  [35.628, 33.275],
  [35.649, 33.24],
  [35.638, 33.09],
  [35.629, 33.01],
  [35.62, 32.9],
  [35.646, 32.855],
  [35.652, 32.8],
  [35.638, 32.74],
  [35.61, 32.683],
];
/** Where the Israeli, Lebanese and Syrian shapes meet, and where the Israeli, Syrian and Jordanian do. */
const GOLAN_NORTH: Position = [35.869, 33.433];
const GOLAN_SOUTH: Position = [35.786, 32.735];

const near = (a: Position, b: Position) =>
  Math.abs(a[0]! - b[0]!) < 0.002 && Math.abs(a[1]! - b[1]!) < 0.002;

/** The corners of a closed ring from `from` to `to`, going forward. */
function run(ring: Position[], from: number, to: number): Position[] {
  const open = ring.slice(0, -1);
  return from <= to ? open.slice(from, to + 1) : [...open.slice(from), ...open.slice(0, to + 1)];
}

/**
 * The two ways round a closed ring from `a` to `b`, the one holding `through` first. Each is in the
 * order of the ring, so it starts at `a` when the ring goes from `a` through `through` to `b`.
 */
function split(ring: Position[], a: Position, b: Position, through: Position) {
  const open = ring.slice(0, -1);
  const i = open.findIndex((point) => near(point, a));
  const j = open.findIndex((point) => near(point, b));
  if (i < 0 || j < 0) throw new Error("A boundary point is not in the map data.");
  const forward = run(ring, i, j);
  return forward.some((point) => near(point, through))
    ? { inside: forward, rest: run(ring, j, i), fromA: true }
    : { inside: run(ring, j, i), rest: forward, fromA: false };
}

const close = (path: Position[]): Position[] => [...path, path[0]!];

/** Moves the Golan from the ring of Israel to the ring of Syria. */
function moveGolan(israel: Position[], syria: Position[]) {
  const [start, end] = [GOLAN_WEST[0]!, GOLAN_WEST.at(-1)!];
  // Israel: the run from one end of the new line to the other that goes round the Golan.
  const home = split(israel, start, end, GOLAN_NORTH);
  const line = home.fromA ? GOLAN_WEST : GOLAN_WEST.toReversed();
  const newIsrael = close([...line.slice(0, -1), ...home.rest.slice(0, -1)]);
  // The Golan itself, wound as Israel is.
  const golan = close([...home.inside, ...line.toReversed().slice(1, -1)]);
  // Syria gives up its old edge with Israel for the rest of the outline of the Golan.
  const outline = split(golan, GOLAN_NORTH, GOLAN_SOUTH, start).inside;
  const old = split(syria, GOLAN_NORTH, GOLAN_SOUTH, [35.883, 32.999]);
  const forward = old.fromA ? near(outline[0]!, GOLAN_NORTH) : near(outline[0]!, GOLAN_SOUTH);
  const patch = forward ? outline : outline.toReversed();
  return { israel: newIsrael, syria: close([...patch.slice(0, -1), ...old.rest.slice(0, -1)]) };
}

/** The part of a ring on one side of a parallel, with the cut drawn point by point. */
function clipRing(ring: Position[], north: boolean): Position[] | null {
  const keep = (point: Position) =>
    north ? point[1]! >= SAHARA_PARALLEL : point[1]! < SAHARA_PARALLEL;
  const out: Position[] = [];
  for (let i = 0; i < ring.length - 1; i++) {
    const [a, b] = [ring[i]!, ring[i + 1]!];
    if (keep(a)) out.push(a);
    if (keep(a) !== keep(b)) {
      const t = (SAHARA_PARALLEL - a[1]!) / (b[1]! - a[1]!);
      out.push([a[0]! + t * (b[0]! - a[0]!), SAHARA_PARALLEL]);
    }
  }
  if (out.length < 3) return null;
  // A parallel is not the shortest way between two points, so the cut is made of short steps.
  const stepped = out.flatMap((a, i) => {
    const b = out[(i + 1) % out.length]!;
    if (Math.abs(a[1]! - SAHARA_PARALLEL) > 1e-6 || Math.abs(b[1]! - SAHARA_PARALLEL) > 1e-6) {
      return [a];
    }
    const steps = Math.max(1, Math.ceil(Math.abs(b[0]! - a[0]!) / 0.25));
    return Array.from({ length: steps }, (_, k) => [
      a[0]! + ((b[0]! - a[0]!) * k) / steps,
      SAHARA_PARALLEL,
    ]);
  });
  return close(stepped);
}

const clip = (polygons: Position[][][], north: boolean): Position[][][] =>
  polygons.flatMap((rings) => {
    const clipped = rings.map((ring) => clipRing(ring, north));
    return clipped[0] ? [clipped.filter((ring) => ring !== null)] : [];
  });

/** The pieces of some lines whose points all pass `keep`. */
function within(lines: Position[][], keep: (point: Position) => boolean): Position[][] {
  const out: Position[][] = [];
  for (const line of lines) {
    let piece: Position[] = [];
    for (const point of [...line, null]) {
      if (point && keep(point)) piece.push(point);
      else {
        if (piece.length > 1) out.push(piece);
        piece = [];
      }
    }
  }
  return out;
}

/** The distance of a point from the segment between two others, in degrees. */
function offLine(p: Position, a: Position, b: Position): number {
  const [dx, dy] = [b[0]! - a[0]!, b[1]! - a[1]!];
  const length = dx * dx + dy * dy;
  const t = length
    ? Math.max(0, Math.min(1, ((p[0]! - a[0]!) * dx + (p[1]! - a[1]!) * dy) / length))
    : 0;
  return Math.hypot(p[0]! - a[0]! - t * dx, p[1]! - a[1]! - t * dy);
}

/** Which points of a line a Douglas-Peucker pass keeps. */
function essential(points: Position[], tolerance: number): boolean[] {
  const kept = points.map((_, i) => i === 0 || i === points.length - 1);
  const stack: [number, number][] = [[0, points.length - 1]];
  while (stack.length) {
    const [from, to] = stack.pop()!;
    let far = 0;
    let at = -1;
    for (let i = from + 1; i < to; i++) {
      const d = offLine(points[i]!, points[from]!, points[to]!);
      if (d > far) [far, at] = [d, i];
    }
    if (far > tolerance) {
      kept[at] = true;
      stack.push([from, at], [at, to]);
    }
  }
  return kept;
}

/** Where every point stays: the Levant and Cyprus, whose shapes are small, and the Golan. */
const DETAIL = { west: 32, east: 36.8, south: 29.4, north: 35.8 };
const isDetail = ([lon, lat]: Position) =>
  lon! > DETAIL.west && lon! < DETAIL.east && lat! > DETAIL.south && lat! < DETAIL.north;

/**
 * The finer atlas with about the weight of the coarse one: it is eight times the points, drawn on
 * every map. Shared edges are thinned once, so neighbors still meet.
 */
function thin(topology: CountryTopology, tolerance: number): CountryTopology {
  const { scale, translate } = topology.transform!;
  const arcs = topology.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    const quantized = arc.map(([dx, dy]) => [(x += dx!), (y += dy!)]);
    const points = quantized.map(([qx, qy]) => [
      qx! * scale[0] + translate[0],
      qy! * scale[1] + translate[1],
    ]);
    const detail = points.some(isDetail);
    // A closed arc is a whole island: cut at its farthest point so both halves have two ends.
    const closed = arc.length > 2 && near(points[0]!, points.at(-1)!);
    const half = closed
      ? points.reduce(
          (best, p, i) =>
            Math.hypot(p[0]! - points[0]![0]!, p[1]! - points[0]![1]!) >
            Math.hypot(points[best]![0]! - points[0]![0]!, points[best]![1]! - points[0]![1]!)
              ? i
              : best,
          0,
        )
      : 0;
    let kept = detail
      ? points.map(() => true)
      : closed
        ? [
            ...essential(points.slice(0, half + 1), tolerance),
            ...essential(points.slice(half), tolerance).slice(1),
          ]
        : essential(points, tolerance);
    // A small island or a short edge would fold flat: it stays whole.
    if (kept.filter(Boolean).length < (closed ? 6 : 3)) kept = points.map(() => true);
    let [lx, ly] = [0, 0];
    return quantized
      .filter((_, i) => kept[i])
      .map(([qx, qy]) => {
        const delta = [qx! - lx, qy! - ly];
        [lx, ly] = [qx!, qy!];
        return delta;
      });
  });
  return { ...topology, arcs };
}

const polygonsOf = (geometry: Geometry): Position[][][] =>
  geometry.type === "Polygon"
    ? [geometry.coordinates]
    : (geometry as { coordinates: Position[][][] }).coordinates;

const contains = (ring: Position[], [x, y]: Position): boolean =>
  ring.reduce((inside, a, i) => {
    const b = ring[(i + 1) % ring.length]!;
    return a[1]! > y! !== b[1]! > y! &&
      x! < a[0]! + ((y! - a[1]!) / (b[1]! - a[1]!)) * (b[0]! - a[0]!)
      ? !inside
      : inside;
  }, false);

/** Islands under this size are about a pixel of a world map and are left out. */
function withoutSpecks(polygons: Position[][][]): Position[][][] {
  const extent = (ring: Position[]) => {
    const lons = ring.map((point) => point[0]!);
    const lats = ring.map((point) => point[1]!);
    return Math.max(Math.max(...lons) - Math.min(...lons), Math.max(...lats) - Math.min(...lats));
  };
  const sizes = polygons.map((rings) => extent(rings[0]!));
  const largest = sizes.indexOf(Math.max(...sizes));
  // A country keeps its largest island whatever its size.
  return polygons.filter(
    (rings, i) => i === largest || sizes[i]! >= 0.4 || rings[0]!.some(isDetail),
  );
}

/** The countries of a `world-atlas` countries file (50m) as United Nations maps draw them. */
export function toUnWorld(atlas: CountryTopology, names: { siachen?: string } = {}): UnWorld {
  const shapes = shapesOf(atlas);
  const byName = (name: string) => shapes.find((shape) => shape.properties.name === name)!;
  const topology = thin(atlas, 0.08);
  const boundary = (a: string, b: string): Position[][] =>
    mesh(
      topology,
      { type: "GeometryCollection", geometries: [byName(a), byName(b)] },
      (x, y) => x !== y,
    ).coordinates;
  const thinned = shapesOf(topology);
  const arcsOf = (shape: Shape) => (shape.type === "Polygon" ? [shape.arcs] : shape.arcs);

  // Crimea is one polygon of the Russian shape: it goes to Ukraine before the edges are joined.
  const russia = thinned.find((shape) => shape.properties.name === "Russia")!;
  const crimea = arcsOf(russia).find((arcs) =>
    contains(polygonsOf(merge(topology, [{ type: "Polygon", arcs }]))[0]![0]!, [34.1, 45.2]),
  )!;

  const features = thinned.flatMap((shape) => {
    const name = shape.properties.name!;
    if (Object.hasOwn(PART_OF, name)) return [];
    const parts = thinned.filter((other) => PART_OF[other.properties.name!] === name);
    let polygons = [shape, ...parts].flatMap(arcsOf);
    if (name === "Russia") polygons = polygons.filter((arcs) => arcs !== crimea);
    if (name === "Ukraine") polygons = [...polygons, crimea];
    return [
      {
        type: "Feature" as const,
        ...(shape.id === undefined ? {} : { id: String(shape.id) }),
        properties: {
          name: name === "Siachen Glacier" ? (names.siachen ?? name) : name,
        },
        geometry: merge(topology, [{ type: "MultiPolygon", arcs: polygons }]) as Geometry,
      },
    ];
  });
  const find = (name: string) => features.find((f) => f.properties.name === name)!;
  const replace = (name: string, polygons: Position[][][]) => {
    find(name).geometry = { type: "MultiPolygon", coordinates: polygons };
  };

  // The Golan.
  const holds = (polygons: Position[][][], point: Position) =>
    polygons.findIndex((rings) => rings[0]!.some((other) => near(other, point)));
  const israel = polygonsOf(find("Israel").geometry);
  const syria = polygonsOf(find("Syria").geometry);
  const i = holds(israel, GOLAN_NORTH);
  const s = holds(syria, GOLAN_NORTH);
  const moved = moveGolan(israel[i]![0]!, syria[s]![0]!);
  replace("Israel", israel.with(i, [moved.israel, ...israel[i]!.slice(1)]));
  replace("Syria", syria.with(s, [moved.syria, ...syria[s]!.slice(1)]));

  // Western Sahara is everything of the two shapes south of its parallel.
  const both = polygonsOf(
    merge(
      topology,
      thinned.filter((shape) => ["Morocco", "W. Sahara"].includes(shape.properties.name!)),
    ),
  );
  replace("Morocco", clip(both, true));
  replace("W. Sahara", clip(both, false));

  for (const { geometry } of features) {
    const polygons = polygonsOf(geometry);
    if (polygons.length > 1) {
      (geometry as { type: string }).type = "MultiPolygon";
      (geometry as { coordinates: Position[][][] }).coordinates = withoutSpecks(polygons);
    }
  }

  const kashmir = (lines: Position[][], south: number) =>
    within(lines, ([lon, lat]) => lat! > south && lon! < 80.5);
  const siachen = polygonsOf(find(names.siachen ?? "Siachen Glacier").geometry).map(
    (rings) => rings[0]!,
  );
  const dashed: Position[][] = [
    // The armistice line round the West Bank and Gaza.
    ...boundary("Israel", "Palestine"),
    // Jammu and Kashmir: the Line of Control, the line with China and the glacier.
    ...kashmir(boundary("India", "Pakistan"), 32.7),
    ...kashmir(boundary("India", "China"), 32.5),
    ...siachen,
    ...boundary("Sudan", "S. Sudan"),
    // The Ilemi triangle.
    ...boundary("Kenya", "S. Sudan"),
    // The provisional administrative line in the Horn of Africa.
    ...boundary("Ethiopia", "Somalia"),
    // Inside Serbia.
    ...boundary("Kosovo", "Serbia"),
    // The military demarcation line in Korea.
    ...boundary("North Korea", "South Korea"),
  ];

  return {
    countries: { type: "FeatureCollection", features },
    dashed: { type: "MultiLineString", coordinates: dashed },
  };
}

const SIACHEN = { en: "Siachen Glacier", ar: "نهر سياتشن الجليدي" };

/** The world, loaded when a map is on screen: the file is large. */
export function useUnWorld(locale: "en" | "ar" = "en"): UnWorld | null {
  const [world, setWorld] = React.useState<UnWorld | null>(null);
  React.useEffect(() => {
    let live = true;
    void loadWorld(locale).then((next) => {
      if (live) setWorld(next);
    });
    return () => {
      live = false;
    };
  }, [locale]);
  return world;
}

// One page draws the same world a dozen times, so it is shaped once.
const worlds = new Map<string, Promise<UnWorld>>();

function loadWorld(locale: "en" | "ar"): Promise<UnWorld> {
  let world = worlds.get(locale);
  if (!world) {
    world = import("world-atlas/countries-50m.json").then((atlas) =>
      toUnWorld(atlas.default as unknown as CountryTopology, { siachen: SIACHEN[locale] }),
    );
    worlds.set(locale, world);
  }
  return world;
}

function Dashed({ lines }: { lines: MultiLineString }) {
  const { rawPathGenerator } = useChoropleth();
  return React.createElement("path", {
    d: rawPathGenerator(lines) ?? undefined,
    fill: "none",
    stroke: "var(--foreground)",
    strokeDasharray: "3 2",
    strokeOpacity: 0.75,
    vectorEffect: "non-scaling-stroke",
    pointerEvents: "none",
    "data-slot": "un-dashed-boundaries",
  });
}

/** The dashed boundaries, as a layer of the map: put it after the regions. */
export function unBoundaries(world: UnWorld): React.ReactNode {
  return React.createElement(
    "g",
    { key: "un-boundaries" },
    React.createElement(Dashed, { lines: world.dashed }),
  );
}
