// SPDX-License-Identifier: Apache-2.0

// The pure math of a Choropleth chart: the Mercator projection and the graticule, the camera's frame
// of a region, the dot lattice, the marker shapes, the names of countries and the way the arrow keys
// walk a map. A map is never mirrored: west stays on the left in an Arabic page too.

import {
  type GeoPath,
  type GeoPermissibleObjects,
  type GeoProjection,
  geoArea,
  geoBounds,
  geoCentroid,
  geoGraticule,
  geoMercator,
  geoPath,
} from "d3-geo";
import type { Feature, Geometry, MultiLineString, Polygon } from "geojson";

// --- Features --------------------------------------------------------------------------------------

interface ChoroplethFeatureProperties {
  name?: string;
  id?: string | number;
  [key: string]: unknown;
}

type ChoroplethFeature = Feature<Geometry, ChoroplethFeatureProperties>;

// --- Color -----------------------------------------------------------------------------------------

/** The sequential scale of the theme, lowest first. */
const CHOROPLETH_SCALE_VARS = [
  "var(--chart-scale-01)",
  "var(--chart-scale-02)",
  "var(--chart-scale-03)",
  "var(--chart-scale-04)",
  "var(--chart-scale-05)",
] as const;

/** The colors features cycle through when nothing else says. */
const defaultChoroplethColors: string[] = [...CHOROPLETH_SCALE_VARS];

const choroplethCssVars = {
  scale01: CHOROPLETH_SCALE_VARS[0],
  scale02: CHOROPLETH_SCALE_VARS[1],
  scale03: CHOROPLETH_SCALE_VARS[2],
  scale04: CHOROPLETH_SCALE_VARS[3],
  scale05: CHOROPLETH_SCALE_VARS[4],
  patternColor: "var(--chart-scale-pattern-color)",
  stroke: "var(--chart-grid)",
  background: "var(--background)",
};

// --- Projection ------------------------------------------------------------------------------------

/** What the chart reads from its projection. */
interface ChoroplethMercator {
  path: GeoPath<unknown, GeoPermissibleObjects>;
  projection: GeoProjection;
}

interface ChoroplethMercatorConfig {
  scale?: number;
  translate?: [number, number];
  center?: [number, number];
}

/**
 * A Mercator projection and its path writer. Each option is applied only when truthy, in this order,
 * so `scale={0}` keeps d3's default scale. Path coordinates are written with three decimals.
 */
function createChoroplethMercator({
  scale,
  translate,
  center,
}: ChoroplethMercatorConfig): ChoroplethMercator {
  const projection = geoMercator();
  if (scale) projection.scale(scale);
  if (translate) projection.translate(translate);
  if (center) projection.center(center);
  return { path: geoPath(projection).digits(3), projection };
}

// Land that lies wholly south of this latitude is drawn but not framed: Mercator stretches Antarctica
// past the rest of the world, which would shrink every other country to make room for it.
const FIT_SOUTH_LIMIT = -60;

/** The scale and the translate that show all of `features` inside `extent`, with Mercator's own center. */
function fitChoroplethMercator(
  features: readonly ChoroplethFeature[],
  extent: [[number, number], [number, number]],
): { scale: number; translate: [number, number] } {
  const north = features.filter((feature) => geoBounds(feature)[1][1] > FIT_SOUTH_LIMIT);
  const projection = geoMercator().fitExtent(extent, {
    type: "FeatureCollection",
    features: [...(north.length > 0 ? north : features)],
  });
  return { scale: projection.scale(), translate: projection.translate() };
}

/** One SVG path string per feature (null when the geometry draws nothing). */
function projectFeaturePaths(
  mercator: ChoroplethMercator,
  features: readonly GeoPermissibleObjects[],
): (string | null)[] {
  return features.map((feature) => mercator.path(feature) ?? null);
}

/** A projected point, rounded so it reads the same wherever it is written. */
function projectPoint(
  mercator: ChoroplethMercator,
  coordinates: [number, number],
): [number, number] | null {
  const projected = mercator.projection(coordinates);
  if (!projected || !projected.every(Number.isFinite)) return null;
  return [round(projected[0]), round(projected[1])];
}

const round = (value: number) => Math.round(value * 1000) / 1000;

/**
 * The graticule path: the full `geoGraticule()` MultiLineString (minor `step`, 10° by default, plus
 * the major lines) through the projection's path, `""` when empty.
 */
function graticulePath(
  path: (object: MultiLineString) => string | null | undefined,
  step?: [number, number],
): string {
  const graticule = geoGraticule();
  if (step) graticule.step(step);
  return path(graticule()) || "";
}

/** The largest polygon of a feature, so France frames France, not French Guiana. */
function mainland(feature: ChoroplethFeature): Feature<Geometry> {
  const geometry = feature.geometry;
  if (geometry?.type !== "MultiPolygon") return feature;
  let best: Polygon | null = null;
  let bestArea = -1;
  for (const coordinates of geometry.coordinates) {
    const polygon: Polygon = { type: "Polygon", coordinates };
    const area = geoArea(polygon);
    if (area > bestArea) {
      bestArea = area;
      best = polygon;
    }
  }
  return best ? { ...feature, geometry: best } : feature;
}

/** The middle of a feature's mainland on screen, or null when it has none. */
function featureAnchor(
  mercator: ChoroplethMercator,
  feature: ChoroplethFeature,
): [number, number] | null {
  try {
    const centroid = geoCentroid(mainland(feature));
    if (!centroid.every(Number.isFinite)) return null;
    return projectPoint(mercator, centroid as [number, number]);
  } catch {
    // Some geometries have no centroid.
    return null;
  }
}

// --- Camera ----------------------------------------------------------------------------------------

/** Side the camera looks from. `flat` is a straight-down view. */
type ChoroplethViewSide = "west" | "flat" | "east";

/** What the camera looks at: the middle of the frame and the scale. */
type ChoroplethView = { cx: number; cy: number; k: number };

const DEFAULT_CHOROPLETH_ZOOM_EASE = [0.83, 0, 0.17, 1] as const;

function signedYaw(side: ChoroplethViewSide, yaw: number): number {
  if (side === "flat") return 0;
  // Looking from the east brings the east edge toward the viewer.
  return side === "east" ? -yaw : yaw;
}

/** The view that frames a region at 70% of the box, capped at `maxZoom`. */
function frameFeature(
  mercator: ChoroplethMercator,
  feature: ChoroplethFeature,
  width: number,
  height: number,
  maxZoom: number,
): ChoroplethView | null {
  const [[x0, y0], [x1, y1]] = mercator.path.bounds(mainland(feature));
  if (![x0, y0, x1, y1].every(Number.isFinite)) return null;
  const k = Math.min(
    maxZoom,
    Math.max(1, 0.7 * Math.min(width / (x1 - x0 || 1), height / (y1 - y0 || 1))),
  );
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, k };
}

/** The `translate scale` of the camera's group, empty at the overview. */
function cameraTransform(view: ChoroplethView, width: number, height: number): string {
  const tx = width / 2 - view.k * view.cx;
  const ty = height / 2 - view.k * view.cy;
  return view.k === 1 && tx === 0 && ty === 0 ? "" : `translate(${tx} ${ty}) scale(${view.k})`;
}

/** The stops of the fade of the map into the chart edges. `active` is off while the map lies flat. */
function viewportFadeStops(edge: number, active: boolean) {
  const outer = active ? 0 : 1;
  return [
    { offset: "0%", opacity: outer },
    { offset: `${edge}%`, opacity: 1 },
    { offset: `${100 - edge}%`, opacity: 1 },
    { offset: "100%", opacity: outer },
  ];
}

// --- Dot lattice -----------------------------------------------------------------------------------

type ChoroplethDotLattice = "hex" | "square";

interface ChoroplethDot {
  x: number;
  y: number;
  /** Feature index, or -1 for ocean. */
  feature: number;
}

/**
 * One lattice over the whole map. Each dot belongs to the region its centre lands on (read from an
 * index-colored canvas) and is always drawn whole, so coastlines and borders never clip a dot.
 */
function buildChoroplethLattice(
  featurePaths: readonly (string | null)[],
  width: number,
  height: number,
  gap: number,
  lattice: ChoroplethDotLattice,
): ChoroplethDot[] {
  if (typeof document === "undefined" || width < 1 || height < 1 || gap < 1) return [];
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  featurePaths.forEach((d, index) => {
    if (!d) return;
    const id = index + 1;
    ctx.fillStyle = `rgb(${id % 256},${Math.floor(id / 256) % 256},${Math.floor(id / 65_536)})`;
    ctx.fill(new Path2D(d));
  });
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const rowStep = lattice === "hex" ? gap * 0.866 : gap;
  const dots: ChoroplethDot[] = [];
  let row = 0;
  for (let y = gap / 2; y < height; y += rowStep, row++) {
    const offset = lattice === "hex" && row % 2 === 1 ? gap / 2 : 0;
    for (let x = gap / 2 + offset; x < width; x += gap) {
      const id = regionIdAt(pixels, canvas.width, x, y);
      dots.push({
        x: round(x),
        y: round(y),
        feature: id > 0 && id <= featurePaths.length ? id - 1 : -1,
      });
    }
  }
  return dots;
}

/** Region id encoded in the hit canvas at (x, y); 0 is ocean. */
function regionIdAt(pixels: Uint8ClampedArray, canvasWidth: number, x: number, y: number) {
  const p = (Math.floor(y) * canvasWidth + Math.floor(x)) * 4;
  // Unpremultiplied: an anti-aliased edge pixel still carries its id.
  if ((pixels[p + 3] ?? 0) === 0) return 0;
  return (pixels[p] ?? 0) + (pixels[p + 1] ?? 0) * 256 + (pixels[p + 2] ?? 0) * 65_536;
}

/**
 * A dot is a zero-length segment drawn with a round cap, so its size is the path's `stroke-width`:
 * one CSS value that can follow the zoom live.
 */
function dotPath(x: number, y: number): string {
  return `M${x} ${y}h0`;
}

/** The stops of the fade of the dot field toward its edges, as a percent per side. */
function dotFadeStops(lengthPercent: number) {
  const edge = Math.min(45, Math.max(0, lengthPercent));
  return [
    { offset: "0%", opacity: 0 },
    { offset: `${edge}%`, opacity: 1 },
    { offset: `${100 - edge}%`, opacity: 1 },
    { offset: "100%", opacity: 0 },
  ];
}

// --- Markers ---------------------------------------------------------------------------------------

type ChoroplethMarkerShape = "circle" | "triangle" | "square" | "diamond" | "pin";

function markerShapePath(shape: ChoroplethMarkerShape, r: number): string {
  switch (shape) {
    case "triangle":
      return `M0,${-r * 1.15}L${r * 1.05},${r * 0.7}L${-r * 1.05},${r * 0.7}Z`;
    case "square": {
      const s = r * 0.88;
      return `M${-s},${-s}H${s}V${s}H${-s}Z`;
    }
    case "diamond":
      return `M0,${-r * 1.2}L${r * 1.2},0L0,${r * 1.2}L${-r * 1.2},0Z`;
    case "pin": {
      // Tip sits on the coordinate; round head above it.
      const cy = -r * 1.9;
      const hx = r * 0.82;
      const hy = cy + r * 0.57;
      return `M0,0L${-hx},${hy}A${r},${r} 0 1,1 ${hx},${hy}Z`;
    }
    default:
      return `M${-r},0a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;
  }
}

/** A stable offset per label, so "always" pulses do not fire in lockstep. */
function pulseDelay(label: string): string {
  let h = 0;
  for (let i = 0; i < label.length; i++) {
    h = (h * 31 + label.charCodeAt(i)) % 997;
  }
  return `${-(h % 10) * 110}ms`;
}

// --- Names -----------------------------------------------------------------------------------------

// ISO 3166-1: the alpha-2 code and the numeric code of each country and territory. World maps are
// often keyed by the numeric one, and the browser names a country only by the alpha-2 one.
const ISO_NUMERIC = `
AD020 AE784 AF004 AG028 AI660 AL008 AM051 AO024 AQ010 AR032 AS016 AT040 AU036 AW533 AX248 AZ031
BA070 BB052 BD050 BE056 BF854 BG100 BH048 BI108 BJ204 BL652 BM060 BN096 BO068 BQ535 BR076 BS044
BT064 BV074 BW072 BY112 BZ084 CA124 CC166 CD180 CF140 CG178 CH756 CI384 CK184 CL152 CM120 CN156
CO170 CR188 CU192 CV132 CW531 CX162 CY196 CZ203 DE276 DJ262 DK208 DM212 DO214 DZ012 EC218 EE233
EG818 EH732 ER232 ES724 ET231 FI246 FJ242 FK238 FM583 FO234 FR250 GA266 GB826 GD308 GE268 GF254
GG831 GH288 GI292 GL304 GM270 GN324 GP312 GQ226 GR300 GS239 GT320 GU316 GW624 GY328 HK344 HM334
HN340 HR191 HT332 HU348 ID360 IE372 IL376 IM833 IN356 IO086 IQ368 IR364 IS352 IT380 JE832 JM388
JO400 JP392 KE404 KG417 KH116 KI296 KM174 KN659 KP408 KR410 KW414 KY136 KZ398 LA418 LB422 LC662
LI438 LK144 LR430 LS426 LT440 LU442 LV428 LY434 MA504 MC492 MD498 ME499 MF663 MG450 MH584 MK807
ML466 MM104 MN496 MO446 MP580 MQ474 MR478 MS500 MT470 MU480 MV462 MW454 MX484 MY458 MZ508 NA516
NC540 NE562 NF574 NG566 NI558 NL528 NO578 NP524 NR520 NU570 NZ554 OM512 PA591 PE604 PF258 PG598
PH608 PK586 PL616 PM666 PN612 PR630 PS275 PT620 PW585 PY600 QA634 RE638 RO642 RS688 RU643 RW646
SA682 SB090 SC690 SD729 SE752 SG702 SH654 SI705 SJ744 SK703 SL694 SM674 SN686 SO706 SR740 SS728
ST678 SV222 SX534 SY760 SZ748 TC796 TD148 TF260 TG768 TH764 TJ762 TK772 TL626 TM795 TN788 TO776
TR792 TT780 TV798 TW158 TZ834 UA804 UG800 UM581 US840 UY858 UZ860 VA336 VC670 VE862 VG092 VI850
VN704 VU548 WF876 WS882 YE887 YT175 ZA710 ZM894 ZW716
`;

let numericCodes: Map<string, string> | null = null;

function alpha2OfNumeric(numeric: string): string | undefined {
  numericCodes ??= new Map(
    ISO_NUMERIC.trim()
      .split(/\s+/)
      .map((entry) => [entry.slice(2), entry.slice(0, 2)]),
  );
  return numericCodes.get(numeric);
}

const ALPHA2 = /^[A-Z]{2}$/;
const NUMERIC = /^\d{3}$/;

/**
 * The ISO 3166-1 alpha-2 code of a country feature: its `iso_a2` property, or an `id` that is a
 * three-digit string, the ISO numeric code (`"250"`), the way the common world maps are keyed.
 * Anything else, such as the two-digit codes of the states of a country, gives `undefined`.
 */
function isoRegionCode(feature: ChoroplethFeature): string | undefined {
  const properties = feature.properties ?? {};
  for (const key of ["iso_a2", "ISO_A2"]) {
    const value = properties[key];
    if (typeof value === "string" && ALPHA2.test(value)) return value;
  }
  const id = feature.id ?? properties.id;
  return typeof id === "string" && NUMERIC.test(id) ? alpha2OfNumeric(id) : undefined;
}

/**
 * The name of a country or territory in the language of the page, if the browser knows the code.
 * `overrides` wins, for the names a map writes differently from the browser.
 */
function createRegionNames(
  locale: string,
  overrides: Readonly<Record<string, string>> = {},
): (code: string) => string | undefined {
  let names: Intl.DisplayNames | undefined;
  try {
    names = new Intl.DisplayNames(locale, { type: "region" });
  } catch {
    // An engine without the region names keeps the names of the data.
  }
  return (code) => {
    if (!ALPHA2.test(code)) return undefined;
    if (Object.hasOwn(overrides, code)) return overrides[code];
    const name = names?.of(code);
    return name && name !== code ? name : undefined;
  };
}

// --- Keyboard --------------------------------------------------------------------------------------

/** A place the arrow keys can stop at: a region or a marker, at its point on the flat map. */
type ChoroplethTarget = { key: string; x: number; y: number; name: string };

type ChoroplethStep = "up" | "down" | "left" | "right";

/**
 * The next place in a direction of the map (west is left in any language): the nearest one, where a
 * step off the line costs twice a step along it. `null` when nothing lies that way.
 */
function stepChoroplethTarget(
  targets: readonly ChoroplethTarget[],
  currentKey: string,
  step: ChoroplethStep,
): ChoroplethTarget | null {
  const current = targets.find((target) => target.key === currentKey);
  if (!current) return null;
  const horizontal = step === "left" || step === "right";
  const sign = step === "left" || step === "up" ? -1 : 1;
  let best: ChoroplethTarget | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const target of targets) {
    if (target.key === currentKey) continue;
    const dx = target.x - current.x;
    const dy = target.y - current.y;
    const along = sign * (horizontal ? dx : dy);
    const across = Math.abs(horizontal ? dy : dx);
    if (along <= 0.5) continue;
    // A place more than 63 degrees off the line is only taken when nothing is nearer it.
    const score = along + 2 * across + (across > 2 * along ? 1e6 : 0);
    if (score < bestScore) {
      best = target;
      bestScore = score;
    }
  }
  return best;
}

export {
  CHOROPLETH_SCALE_VARS,
  DEFAULT_CHOROPLETH_ZOOM_EASE,
  alpha2OfNumeric,
  buildChoroplethLattice,
  cameraTransform,
  choroplethCssVars,
  createChoroplethMercator,
  createRegionNames,
  defaultChoroplethColors,
  dotFadeStops,
  dotPath,
  featureAnchor,
  fitChoroplethMercator,
  frameFeature,
  graticulePath,
  isoRegionCode,
  mainland,
  markerShapePath,
  projectFeaturePaths,
  projectPoint,
  pulseDelay,
  signedYaw,
  stepChoroplethTarget,
  viewportFadeStops,
};
export type {
  ChoroplethDot,
  ChoroplethDotLattice,
  ChoroplethFeature,
  ChoroplethFeatureProperties,
  ChoroplethMarkerShape,
  ChoroplethMercator,
  ChoroplethStep,
  ChoroplethTarget,
  ChoroplethView,
  ChoroplethViewSide,
};
