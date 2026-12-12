// SPDX-License-Identifier: Apache-2.0

// The maths of a Gauge with no DOM: the notches of an arc or of a linear track, the radii of the
// layers round a dial, the arc paths, and the options of the ruler, needle, zones, sector, ring,
// dots, disc and glow. Angles are degrees, 0 at 3 o'clock and increasing clockwise (the SVG
// convention). Every path is drawn left to right; a RTL gauge mirrors the whole drawing.

// ---------------------------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------------------------

const DEFAULT_ACTIVE_FILL_OPACITY = 1;
const DEFAULT_INACTIVE_FILL_OPACITY = 0.8;
const DEFAULT_LINEAR_GAUGE_HEIGHT = 24;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

// ---------------------------------------------------------------------------------------------
// Notches
// ---------------------------------------------------------------------------------------------

type NotchPoint = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x3: number;
  y3: number;
  x4: number;
  y4: number;
};

type ComputedNotch = {
  index: number;
  points: NotchPoint;
  isActive: boolean;
  gradientColor: string;
  xCenter: number;
  yCenter: number;
};

/** A color `factor` of the way from one `#rrggbb` to another. */
function interpolateGaugeHex(color1: string, color2: string, factor: number): string {
  const hex = (c: string) => Number.parseInt(c, 16);
  const r1 = hex(color1.slice(1, 3));
  const g1 = hex(color1.slice(3, 5));
  const b1 = hex(color1.slice(5, 7));
  const r2 = hex(color2.slice(1, 3));
  const g2 = hex(color2.slice(3, 5));
  const b2 = hex(color2.slice(5, 7));

  const r = Math.round(r1 + (r2 - r1) * factor);
  const g = Math.round(g1 + (g2 - g1) * factor);
  const b = Math.round(b1 + (b2 - b1) * factor);

  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/** The path of a notch, its corners rounded by up to `cornerRadiusPx`. */
function createNotchPath(
  points: NotchPoint,
  cornerRadiusPx: number,
  verticalDepth: number,
): string {
  const { x1, y1, x2, y2, x3, y3, x4, y4 } = points;

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(bx - ax, by - ay);

  const d12 = dist(x1, y1, x2, y2);
  const d23 = dist(x2, y2, x3, y3);
  const d34 = dist(x3, y3, x4, y4);
  const d41 = dist(x4, y4, x1, y1);

  if (cornerRadiusPx <= 0) {
    return `M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} L ${x4} ${y4} Z`;
  }

  const minEdge = Math.min(d12, d23, d34, d41);
  const cr = Math.min(
    cornerRadiusPx,
    verticalDepth * 0.48,
    d12 * 0.49,
    d23 * 0.49,
    d34 * 0.49,
    d41 * 0.49,
    minEdge * 0.49,
  );

  const r1 = Math.min(cr / d12, 0.49);
  const r2 = Math.min(cr / d23, 0.49);
  const r3 = Math.min(cr / d34, 0.49);
  const r4 = Math.min(cr / d41, 0.49);

  const p1a = { x: lerp(x1, x4, r4), y: lerp(y1, y4, r4) };
  const p1b = { x: lerp(x1, x2, r1), y: lerp(y1, y2, r1) };
  const p2a = { x: lerp(x2, x1, r1), y: lerp(y2, y1, r1) };
  const p2b = { x: lerp(x2, x3, r2), y: lerp(y2, y3, r2) };
  const p3a = { x: lerp(x3, x2, r2), y: lerp(y3, y2, r2) };
  const p3b = { x: lerp(x3, x4, r3), y: lerp(y3, y4, r3) };
  const p4a = { x: lerp(x4, x3, r3), y: lerp(y4, y3, r3) };
  const p4b = { x: lerp(x4, x1, r4), y: lerp(y4, y1, r4) };

  return `M ${p1a.x} ${p1a.y} Q ${x1} ${y1} ${p1b.x} ${p1b.y} L ${p2a.x} ${p2a.y} Q ${x2} ${y2} ${p2b.x} ${p2b.y} L ${p3a.x} ${p3a.y} Q ${x3} ${y3} ${p3b.x} ${p3b.y} L ${p4a.x} ${p4a.y} Q ${x4} ${y4} ${p4b.x} ${p4b.y} Z`;
}

type ArcNotchesInput = {
  count: number;
  totalNotches: number;
  startAngle: number;
  endAngle: number;
  spacing: number;
  centerX: number;
  centerY: number;
  outerRadius: number;
  innerRadius: number;
  notchLength: number;
  uniformWidth: boolean;
  activeNotches: number;
  /** The color of the notch at this place, from 0 to 1 along the track. */
  colorAt: (t: number) => string;
};

/** The notches of an arc track. `count` is 0 when the arc style is not `notches`. */
function arcNotches(input: ArcNotchesInput): ComputedNotch[] {
  const {
    count,
    totalNotches,
    startAngle,
    endAngle,
    spacing,
    centerX,
    centerY,
    outerRadius,
    innerRadius,
    notchLength,
    uniformWidth,
    activeNotches,
    colorAt,
  } = input;
  const totalAngle = endAngle - startAngle;
  const availableAngle = totalAngle * (1 - spacing / 100);
  const notchAngle = totalNotches > 0 ? availableAngle / totalNotches : 0;
  const gapDen = totalNotches - 1 > 0 ? totalNotches - 1 : 1;
  const gapAngle = (totalAngle * (spacing / 100)) / gapDen;

  return Array.from({ length: count }, (_, i) => {
    const angle = startAngle + i * (notchAngle + gapAngle) + notchAngle / 2;
    const radians = (angle * Math.PI) / 180;
    const arcNotchWidth = notchAngle * 0.8;
    const halfWidth = (arcNotchWidth * Math.PI) / 180 / 2;

    const x1 = centerX + Math.cos(radians - halfWidth) * outerRadius;
    const y1 = centerY + Math.sin(radians - halfWidth) * outerRadius;
    const x2 = centerX + Math.cos(radians + halfWidth) * outerRadius;
    const y2 = centerY + Math.sin(radians + halfWidth) * outerRadius;

    let x3: number;
    let y3: number;
    let x4: number;
    let y4: number;

    if (uniformWidth) {
      const perpX = Math.cos(radians);
      const perpY = Math.sin(radians);
      x3 = x2 - perpX * notchLength;
      y3 = y2 - perpY * notchLength;
      x4 = x1 - perpX * notchLength;
      y4 = y1 - perpY * notchLength;
    } else {
      x3 = centerX + Math.cos(radians + halfWidth) * innerRadius;
      y3 = centerY + Math.sin(radians + halfWidth) * innerRadius;
      x4 = centerX + Math.cos(radians - halfWidth) * innerRadius;
      y4 = centerY + Math.sin(radians - halfWidth) * innerRadius;
    }

    const denom = totalNotches > 1 ? totalNotches - 1 : 1;
    return {
      index: i,
      points: { x1, y1, x2, y2, x3, y3, x4, y4 },
      isActive: i < activeNotches,
      gradientColor: colorAt(i / denom),
      xCenter: centerX,
      yCenter: centerY,
    };
  });
}

/** The vertical measures of a linear track: how deep its notches are and how they taper. */
function linearMetrics(height: number, notchLengthPercent: number, uniformWidth: boolean) {
  const centerY = height / 2;
  const depthFactor = Math.min(100, Math.max(5, notchLengthPercent)) / 100;
  const outerOffset = (height / 2) * depthFactor;
  const taperRatio = 28 / 42;
  const innerOffset = uniformWidth ? outerOffset : outerOffset * taperRatio;
  const notchDepth = uniformWidth ? outerOffset * 2 : outerOffset - innerOffset;
  const cornerVerticalDepth = uniformWidth ? notchDepth : outerOffset * 2;
  return { centerY, outerOffset, innerOffset, notchDepth, cornerVerticalDepth };
}

type LinearNotchesInput = ReturnType<typeof linearMetrics> & {
  totalNotches: number;
  width: number;
  spacing: number;
  notchWidthPercent: number;
  uniformWidth: boolean;
  activeNotches: number;
  colorAt: (t: number) => string;
};

/** The notches of a linear track, from left to right. */
function linearNotches(input: LinearNotchesInput): ComputedNotch[] {
  const {
    totalNotches,
    width,
    spacing,
    notchWidthPercent,
    uniformWidth,
    activeNotches,
    colorAt,
    centerY,
    outerOffset,
    innerOffset,
    notchDepth,
  } = input;
  const widthFactor = Math.min(100, Math.max(10, notchWidthPercent)) / 100;
  const availableWidth = width * (1 - spacing / 100);
  const slotWidth = totalNotches > 0 ? availableWidth / totalNotches : 0;
  const gapDen = totalNotches - 1 > 0 ? totalNotches - 1 : 1;
  const gapWidth = (width * (spacing / 100)) / gapDen;

  return Array.from({ length: totalNotches }, (_, i) => {
    const xCenter = i * (slotWidth + gapWidth) + slotWidth / 2;
    const halfWidth = (slotWidth * widthFactor) / 2;

    let x1: number;
    let y1: number;
    let x2: number;
    let y2: number;
    let x3: number;
    let y3: number;
    let x4: number;
    let y4: number;

    if (uniformWidth) {
      const halfHeight = notchDepth / 2;
      x1 = xCenter - halfWidth;
      y1 = centerY - halfHeight;
      x2 = xCenter + halfWidth;
      y2 = centerY - halfHeight;
      x3 = xCenter + halfWidth;
      y3 = centerY + halfHeight;
      x4 = xCenter - halfWidth;
      y4 = centerY + halfHeight;
    } else {
      x1 = xCenter - halfWidth;
      y1 = centerY - outerOffset;
      x2 = xCenter + halfWidth;
      y2 = centerY - outerOffset;
      const innerHalfWidth = halfWidth * (innerOffset / outerOffset);
      x3 = xCenter + innerHalfWidth;
      y3 = centerY + outerOffset;
      x4 = xCenter - innerHalfWidth;
      y4 = centerY + outerOffset;
    }

    const denom = totalNotches > 1 ? totalNotches - 1 : 1;
    return {
      index: i,
      points: { x1, y1, x2, y2, x3, y3, x4, y4 },
      isActive: i < activeNotches,
      gradientColor: colorAt(i / denom),
      xCenter,
      yCenter: centerY,
    };
  });
}

function resolveGaugeBgFill(options: {
  notchIndex: number;
  totalNotches: number;
  hasCustomInactive: boolean;
  inactiveFill?: string;
  useThemePaletteGradient: boolean;
  useGradient: boolean;
  inactiveGrad0: string;
  inactiveGrad1: string;
  trackFill: string;
  /** The color of the faded track of a linear gauge with the theme gradient. */
  themeFill: string;
  linearMode: boolean;
}): string {
  const {
    notchIndex,
    totalNotches,
    hasCustomInactive,
    inactiveFill,
    useThemePaletteGradient,
    useGradient,
    inactiveGrad0,
    inactiveGrad1,
    trackFill,
    themeFill,
    linearMode,
  } = options;

  if (hasCustomInactive) {
    return inactiveFill as string;
  }
  if (useThemePaletteGradient) {
    return linearMode ? themeFill : trackFill;
  }
  if (useGradient) {
    const denom = totalNotches > 1 ? totalNotches - 1 : 1;
    return interpolateGaugeHex(inactiveGrad0, inactiveGrad1, notchIndex / denom);
  }
  return trackFill;
}

function resolveGaugeActiveFill(options: {
  notch: ComputedNotch;
  hasCustomActive: boolean;
  activeFill?: string;
  useThemePaletteGradient: boolean;
  themeActiveGradientId: string;
  useGradient: boolean;
  activeFillSolid: string;
}): string {
  const {
    notch,
    hasCustomActive,
    activeFill,
    useThemePaletteGradient,
    themeActiveGradientId,
    useGradient,
    activeFillSolid,
  } = options;

  if (hasCustomActive) {
    return activeFill as string;
  }
  if (useThemePaletteGradient) {
    return `url(#${themeActiveGradientId})`;
  }
  if (useGradient) {
    return notch.gradientColor;
  }
  return activeFillSolid;
}

// ---------------------------------------------------------------------------------------------
// Arc paths
// ---------------------------------------------------------------------------------------------

const MIN_SWEEP = 0.01;
const MAX_SWEEP = 359.99;

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return [cx + Math.cos(rad) * r, cy + Math.sin(rad) * r] as const;
}

/** Centerline arc from `a0` to `a1` (degrees, clockwise). Empty when degenerate. */
function arcStrokePath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const sweep = Math.min(MAX_SWEEP, a1 - a0);
  if (sweep < MIN_SWEEP || r <= 0) {
    return "";
  }
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a0 + sweep);
  const large = sweep > 180 ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}

/** Filled ring segment between radii `r0` (inner, may be 0) and `r1`. */
function annularSectorPath(
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  a0: number,
  a1: number,
): string {
  const sweep = Math.min(MAX_SWEEP, a1 - a0);
  if (sweep < MIN_SWEEP) {
    return "";
  }
  const end = a0 + sweep;
  const large = sweep > 180 ? 1 : 0;
  const [ox0, oy0] = polar(cx, cy, r1, a0);
  const [ox1, oy1] = polar(cx, cy, r1, end);
  if (r0 <= 0.5) {
    return `M ${cx} ${cy} L ${ox0} ${oy0} A ${r1} ${r1} 0 ${large} 1 ${ox1} ${oy1} Z`;
  }
  const [ix1, iy1] = polar(cx, cy, r0, end);
  const [ix0, iy0] = polar(cx, cy, r0, a0);
  return `M ${ox0} ${oy0} A ${r1} ${r1} 0 ${large} 1 ${ox1} ${oy1} L ${ix1} ${iy1} A ${r0} ${r0} 0 ${large} 0 ${ix0} ${iy0} Z`;
}

// ---------------------------------------------------------------------------------------------
// Layers
// ---------------------------------------------------------------------------------------------

type GaugeZone = {
  /** Start of the zone, 0–100 */
  from: number;
  /** End of the zone, 0–100 */
  to: number;
  color: string;
};

/**
 * `band`: a thin arc ringing the track. `fill`: the fill takes the zone color where it overlaps.
 * `both`.
 */
type GaugeZoneDisplay = "band" | "fill" | "both";

/** The color of the zone at `t` (0 to 1), later zones winning where they overlap. */
function zoneColorAt(zones: readonly GaugeZone[] | undefined, t: number): string | undefined {
  if (!zones) {
    return;
  }
  const index = zoneIndexAt(zones, t * 100);
  return index < 0 ? undefined : zones[index]!.color;
}

/** The place of the zone that holds `percent`, or -1. */
function zoneIndexAt(zones: readonly GaugeZone[], percent: number): number {
  for (let i = zones.length - 1; i >= 0; i--) {
    const zone = zones[i];
    if (zone && percent >= zone.from && percent <= zone.to) {
      return i;
    }
  }
  return -1;
}

const ZONE_BAND_WIDTH = 0.014;

type GaugeSectorOptions = {
  /**
   * `conic`: brightens toward the leading edge. `radial`: brightens toward the rim. `none`: flat
   * `color` (use a `url(#pattern)` for patterns). Default `conic`.
   */
  gradient?: "conic" | "radial" | "none";
  /** Default: the first series color */
  color?: string;
  /** Peak opacity. Default 0.85 */
  opacity?: number;
  /** Inner radius as a fraction of the sector's outer radius. Default 0 */
  innerRadius?: number;
};

type GaugeProgressRingOptions = {
  /** Default: the first series color */
  color?: string;
  /** Remainder color. Default: muted text */
  trackColor?: string;
  /** Remainder opacity. Default 0.35 */
  trackOpacity?: number;
  /** Stroke width as a fraction of size. Default 0.01 */
  width?: number;
  /** Gap from the track as a fraction of size. Default 0.022 */
  gap?: number;
};

type GaugeDotsOptions = {
  /** Concentric rings of dots. Default 5 */
  rings?: number;
  /** Distance between dots (and rings) as a fraction of size. Default 0.03 */
  spacing?: number;
  /** Dot radius in px. Default 1.6 */
  radius?: number;
  /** Default: the first series color */
  color?: string;
  /** Opacity of dots past the value. Default 0.12 */
  dimOpacity?: number;
  /** Opacity of dots up to the value. Default 0.9 */
  litOpacity?: number;
  /** Fade rings toward the center. Default true */
  fadeInward?: boolean;
};

type GaugeCenterDiscOptions = {
  /** Radius as a fraction of size. Default 0.19 */
  radius?: number;
  /** Default: the page background */
  fill?: string;
  /** Default: the text color */
  stroke?: string;
  strokeOpacity?: number;
  /** Ring width in px. Default 3 */
  strokeWidth?: number;
};

type GaugeGlowOptions = {
  /** Blur radius in px. Default 6 */
  blur?: number;
  /** Glow strength 0–1. Default 0.8 */
  intensity?: number;
};

/** `false` or nothing is no layer; `true` is the layer with its defaults. */
function resolveOptions<T extends object>(value: boolean | T | undefined): T | null {
  if (!value) {
    return null;
  }
  return value === true ? ({} as T) : value;
}

function progressRingExtent(options: GaugeProgressRingOptions, size: number) {
  return size * ((options.gap ?? 0.022) + (options.width ?? 0.01));
}

// ---------------------------------------------------------------------------------------------
// Ruler
// ---------------------------------------------------------------------------------------------

type GaugeRulerPosition = "inside" | "outside";

type GaugeRulerLabelOptions = {
  /** `"majors"` labels every major tick; `"ends"` only the first and last */
  show?: "majors" | "ends";
  /** Domain the labels count across. Default 0 → 100 */
  min?: number;
  max?: number;
  format?: (value: number) => string;
  /** Default: the text color at 72% opacity */
  color?: string;
};

type GaugeRulerOptions = {
  /** `inside` (default) sits within the track; `outside` rings it */
  position?: GaugeRulerPosition;
  /** Number of intervals along the sweep (ticks = intervals + 1). Default 50 */
  ticks?: number;
  /** Every Nth tick is a major tick. Default 5 */
  majorEvery?: number;
  /** Tick color. Default: the text color */
  color?: string;
  /** Major tick length as a fraction of gauge size. Default 0.05 */
  majorLength?: number;
  /** Minor tick length as a fraction of gauge size. Default 0.028 */
  minorLength?: number;
  /** Gap between track and ruler as a fraction of gauge size. Default 0.028 */
  gap?: number;
  /** Brighten ticks up to the current value. Default true */
  highlightActive?: boolean;
  /** Numeric labels beside the major ticks */
  labels?: boolean | "majors" | "ends" | GaugeRulerLabelOptions;
};

const RULER_OPACITY = {
  majorLit: 0.95,
  majorDim: 0.32,
  minorLit: 0.55,
  minorDim: 0.16,
} as const;

function resolveRulerLabels(labels: GaugeRulerOptions["labels"]): GaugeRulerLabelOptions | null {
  if (!labels) {
    return null;
  }
  if (labels === true) {
    return { show: "majors" };
  }
  if (typeof labels === "string") {
    return { show: labels };
  }
  return labels;
}

function rulerFontSize(size: number) {
  return Math.max(9, size * 0.034);
}

/** Radial space an outside ruler occupies beyond the track (px). */
function rulerOutsideExtent(options: GaugeRulerOptions, size: number) {
  const { majorLength = 0.05, gap = 0.028 } = options;
  const labels = resolveRulerLabels(options.labels);
  return size * (gap + majorLength) + (labels ? rulerFontSize(size) * 1.8 : 0);
}

// ---------------------------------------------------------------------------------------------
// Needle
// ---------------------------------------------------------------------------------------------

type GaugeNeedleVariant = "line" | "gradient" | "triangle" | "polygon";

type GaugeNeedleOptions = {
  /**
   * `line`: solid rounded stroke. `gradient`: a stroke that fades in toward the tip. `triangle`:
   * a slim acute triangle. `polygon`: a slender diamond. Default `gradient`.
   */
  variant?: GaugeNeedleVariant;
  /** Default: the text color */
  color?: string;
  /** Stroke width (line, gradient) or base width (triangle, polygon) in px */
  width?: number;
  /**
   * Needle length as a fraction of its reach (center to tip). `1` runs from the pivot; shorter
   * values float the needle clear of the center label.
   */
  length?: number;
  /** Draw a pivot cap at the center (best with `length` near 1). */
  pivot?: boolean;
  /**
   * Where the tip lands: just inside the track (`inner`, default), the track's outer edge
   * (`outer`), or past the outermost layer (`edge`).
   */
  tip?: "inner" | "outer" | "edge";
};

const NEEDLE_DEFAULT_WIDTH: Record<GaugeNeedleVariant, number> = {
  line: 2.5,
  gradient: 4,
  triangle: 10,
  polygon: 8,
};

function resolveNeedleOptions(
  needle: boolean | GaugeNeedleVariant | GaugeNeedleOptions | undefined,
): GaugeNeedleOptions | null {
  if (typeof needle === "string") {
    return { variant: needle };
  }
  return resolveOptions(needle);
}

// ---------------------------------------------------------------------------------------------
// Arc layout
// ---------------------------------------------------------------------------------------------

/** Arc track drawing: discrete notches, one rounded stroke, or nothing. */
type GaugeArcStyle = "notches" | "solid" | "none";

/**
 * Radii for every arc layer. Layers ringing the track (progress ring → zone band → outside ruler)
 * claim space from the outside in and the track shrinks to make room.
 */
function computeArcLayout({
  size,
  rulerOptions,
  ringOptions,
  zones,
  zoneDisplay,
  notchLengthPercent,
  arcStyle,
  arcThickness,
  needleTip,
}: {
  size: number;
  rulerOptions: GaugeRulerOptions | null;
  ringOptions: GaugeProgressRingOptions | null;
  zones: readonly GaugeZone[] | undefined;
  zoneDisplay: GaugeZoneDisplay;
  notchLengthPercent: number;
  arcStyle: GaugeArcStyle;
  arcThickness: number;
  needleTip: GaugeNeedleOptions["tip"];
}) {
  const rulerOutside = rulerOptions?.position === "outside";
  const hasZones = zones != null && zones.length > 0;
  const showZoneBand = hasZones && zoneDisplay !== "fill";
  const zoneFill = hasZones && zoneDisplay !== "band" ? zones : undefined;

  const zoneBandExtent = showZoneBand ? size * (0.02 + ZONE_BAND_WIDTH) : 0;
  const ringExtent = ringOptions ? progressRingExtent(ringOptions, size) : 0;
  const rulerExtent = rulerOutside && rulerOptions ? rulerOutsideExtent(rulerOptions, size) : 0;
  const outsideReserve = ringExtent + zoneBandExtent + rulerExtent;
  const outerRadius = (outsideReserve > 0 ? size * 0.47 : size * 0.42) - outsideReserve;

  const depthFactor = Math.min(100, Math.max(5, notchLengthPercent)) / 100;
  const notchLength = (outerRadius / 3) * depthFactor;
  const solidThickness = size * arcThickness;
  const trackDepth: Record<GaugeArcStyle, number> = {
    notches: notchLength,
    solid: solidThickness,
    none: 0,
  };
  const innerRadius = outerRadius - trackDepth[arcStyle];

  const ringWidth = size * (ringOptions?.width ?? 0.01);
  const insideRulerDepth =
    rulerOptions && !rulerOutside
      ? size * ((rulerOptions.gap ?? 0.028) + (rulerOptions.majorLength ?? 0.05) + 0.02)
      : 0;
  const needleReach: Record<NonNullable<GaugeNeedleOptions["tip"]>, number> = {
    inner: innerRadius - size * 0.014,
    outer: outerRadius,
    edge: outerRadius + outsideReserve,
  };

  return {
    outerRadius,
    innerRadius,
    notchLength,
    solidThickness,
    showZoneBand,
    zoneFill,
    rulerOutside,
    ringRadius: outerRadius + size * (ringOptions?.gap ?? 0.022) + ringWidth / 2,
    zoneBandRadius: outerRadius + ringExtent + size * (0.02 + ZONE_BAND_WIDTH / 2),
    outsideRulerAnchor: outerRadius + ringExtent + zoneBandExtent,
    dotsRadius: innerRadius - size * 0.03 - insideRulerDepth,
    needleReach: needleReach[needleTip ?? "inner"],
  };
}

/** With a center disc, the sector starts at the disc's outer edge. */
function fitSectorToDisc(
  sector: GaugeSectorOptions | null,
  disc: GaugeCenterDiscOptions | null,
  size: number,
  outerRadius: number,
): GaugeSectorOptions | null {
  if (!(sector && disc) || outerRadius <= 0) {
    return sector;
  }
  const discEdge = size * (disc.radius ?? 0.19) + (disc.strokeWidth ?? 3) / 2;
  return { ...sector, innerRadius: Math.max(sector.innerRadius ?? 0, discEdge / outerRadius) };
}

export {
  DEFAULT_ACTIVE_FILL_OPACITY,
  DEFAULT_INACTIVE_FILL_OPACITY,
  DEFAULT_LINEAR_GAUGE_HEIGHT,
  NEEDLE_DEFAULT_WIDTH,
  RULER_OPACITY,
  ZONE_BAND_WIDTH,
  annularSectorPath,
  arcNotches,
  arcStrokePath,
  clamp01,
  computeArcLayout,
  createNotchPath,
  fitSectorToDisc,
  interpolateGaugeHex,
  linearMetrics,
  linearNotches,
  polar,
  progressRingExtent,
  resolveGaugeActiveFill,
  resolveGaugeBgFill,
  resolveNeedleOptions,
  resolveOptions,
  resolveRulerLabels,
  rulerFontSize,
  rulerOutsideExtent,
  zoneColorAt,
  zoneIndexAt,
};
export type {
  ComputedNotch,
  GaugeArcStyle,
  GaugeCenterDiscOptions,
  GaugeDotsOptions,
  GaugeGlowOptions,
  GaugeNeedleOptions,
  GaugeNeedleVariant,
  GaugeProgressRingOptions,
  GaugeRulerLabelOptions,
  GaugeRulerOptions,
  GaugeRulerPosition,
  GaugeSectorOptions,
  GaugeZone,
  GaugeZoneDisplay,
  NotchPoint,
};
