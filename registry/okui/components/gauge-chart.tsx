// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  animate,
  domAnimation,
  LazyMotion,
  m,
  type MotionValue,
  type Transition,
  useMotionValue,
  useMotionValueEvent,
} from "motion/react";
import * as React from "react";

import { useFieldLook, SURFACE_DEPTH } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import {
  chartLocale,
  createFormatters,
  resolveColor,
  type ChartPalette,
  type DirProp,
  type Direction,
} from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import {
  annularSectorPath,
  arcNotches,
  arcStrokePath,
  clamp01,
  computeArcLayout,
  createNotchPath,
  DEFAULT_ACTIVE_FILL_OPACITY,
  DEFAULT_INACTIVE_FILL_OPACITY,
  DEFAULT_LINEAR_GAUGE_HEIGHT,
  fitSectorToDisc,
  linearMetrics,
  linearNotches,
  interpolateGaugeHex,
  NEEDLE_DEFAULT_WIDTH,
  polar,
  resolveGaugeActiveFill,
  resolveGaugeBgFill,
  resolveNeedleOptions,
  resolveOptions,
  resolveRulerLabels,
  RULER_OPACITY,
  rulerFontSize,
  ZONE_BAND_WIDTH,
  zoneColorAt,
  zoneIndexAt,
  type ComputedNotch,
  type GaugeArcStyle,
  type GaugeCenterDiscOptions,
  type GaugeDotsOptions,
  type GaugeGlowOptions,
  type GaugeNeedleOptions,
  type GaugeNeedleVariant,
  type GaugeProgressRingOptions,
  type GaugeRulerLabelOptions,
  type GaugeRulerOptions,
  type GaugeRulerPosition,
  type GaugeSectorOptions,
  type GaugeZone,
  type GaugeZoneDisplay,
} from "@/lib/okui/gauge-chart-core";
import {
  CHART_CENTER_CONTAINER_CLASS,
  CHART_CENTER_LABEL_CLASS,
  CHART_CENTER_VALUE_CLASS,
  ParentSize,
  useIsomorphicLayoutEffect,
} from "@/lib/okui/polar-core";
import { warnOnce } from "@/lib/okui/warn";
import {
  ChartStatFlow,
  defaultChartStatFlowFormat,
  type ChartStatFlowFormat,
} from "@/components/okui/polar-stat";
import { cn } from "@/lib/utils";

/*
 * A single reading from 0 to 100 as a dial (notches, one solid stroke, or none, with a ruler, a
 * needle, zones, a sector, a progress ring, dots, a glow and a center disc) or as a linear track,
 * with a figure in the middle or beside the track. It has no interaction: a screen reader hears it
 * as a meter with a value, and a change of value is announced. In a RTL page the whole drawing is
 * mirrored, so the sweep and the needle run in the reading direction; the text stays upright.
 */

// ---------------------------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------------------------

const TRACK_COLOR = "var(--chart-grid, var(--border))";
const FOREGROUND = "var(--chart-foreground, var(--foreground))";
const BACKGROUND = "var(--chart-background, var(--background))";
const MUTED = "var(--chart-foreground-muted, var(--muted-foreground))";

/** A `color` as CSS: any color or paint, or `chart-1` to `chart-5`. */
const paint = (color: string) => resolveColor(color, 0);

/** First strong, left to right and right to left isolates, and the mark that ends them. */
const ISOLATES = /[\u2066-\u2069]/g;

// ---------------------------------------------------------------------------------------------
// Sweep
// ---------------------------------------------------------------------------------------------

/**
 * Default sweep: a critically damped spring (no bounce). It decelerates into the value like a real
 * dial settling, and keeps its velocity when the value changes mid-flight instead of restarting.
 */
const DEFAULT_GAUGE_SWEEP_TRANSITION: Transition = {
  type: "spring",
  visualDuration: 0.9,
  bounce: 0,
};

/** Track and ruler fade in before the fill starts sweeping. */
const GAUGE_TRACK_ENTER_TRANSITION: Transition = {
  duration: 0.45,
  ease: [0.23, 1, 0.32, 1],
};

/** Track fades in, then the fill sweeps from zero. */
const FILL_ENTER_DELAY = 0.12;

/**
 * Animates a motion value toward `target`. Starts from 0 on mount (after `enterDelay`), then follows
 * later target changes from wherever it is. Runs entirely off React state: subscribers write to the
 * DOM directly.
 */
function useGaugeSweep({
  target,
  transition,
  enterDelay,
  instant,
}: {
  target: number;
  transition: Transition;
  enterDelay: number;
  instant: boolean;
}): MotionValue<number> {
  const progress = useMotionValue(instant ? target : 0);
  const enteredRef = React.useRef(false);
  const transitionKey = JSON.stringify(transition);
  const transitionRef = React.useRef(transition);
  React.useEffect(() => {
    transitionRef.current = transition;
  });

  React.useEffect(() => {
    if (instant) {
      progress.jump(target);
      enteredRef.current = true;
      return;
    }
    const delay = enteredRef.current ? 0 : enterDelay;
    enteredRef.current = true;
    const controls = animate(progress, target, { ...transitionRef.current, delay });
    return () => controls.stop();
  }, [target, instant, transitionKey, enterDelay, progress]);

  return progress;
}

/** Subscribe to a motion value and run `apply` on mount and on every change. */
function useMotionValueApply(value: MotionValue<number>, apply: (v: number) => void) {
  const applyRef = React.useRef(apply);
  useIsomorphicLayoutEffect(() => {
    applyRef.current = apply;
    applyRef.current(value.get());
  });
  useMotionValueEvent(value, "change", (v) => applyRef.current(v));
}

// ---------------------------------------------------------------------------------------------
// Dial layers
// ---------------------------------------------------------------------------------------------

type LayerProps = {
  cx: number;
  cy: number;
  startAngle: number;
  endAngle: number;
  progress: MotionValue<number>;
};

function GaugeZoneBands({
  cx,
  cy,
  radius,
  size,
  startAngle,
  endAngle,
  zones,
  opacity = 0.9,
}: {
  cx: number;
  cy: number;
  radius: number;
  size: number;
  startAngle: number;
  endAngle: number;
  zones: readonly GaugeZone[];
  opacity?: number;
}) {
  const sweep = endAngle - startAngle;
  return (
    <g data-slot="gauge-zones">
      {zones.map((z) => (
        <path
          d={arcStrokePath(
            cx,
            cy,
            radius,
            startAngle + clamp01(z.from / 100) * sweep,
            startAngle + clamp01(z.to / 100) * sweep,
          )}
          fill="none"
          key={`${z.from}-${z.to}-${z.color}`}
          stroke={z.color}
          strokeOpacity={opacity}
          strokeWidth={size * ZONE_BAND_WIDTH}
        />
      ))}
    </g>
  );
}

function GaugeSolidArc({
  cx,
  cy,
  radius,
  thickness,
  startAngle,
  endAngle,
  progress,
  trackColor,
  trackOpacity,
  fill,
  fillOpacity,
  zones,
  glowFilterId,
}: LayerProps & {
  /** Centerline radius */
  radius: number;
  thickness: number;
  trackColor: string;
  trackOpacity: number;
  fill: string;
  fillOpacity: number;
  /** Zones painted over the fill (`zoneDisplay` fill or both) */
  zones?: readonly GaugeZone[];
  glowFilterId?: string;
}) {
  const sweep = endAngle - startAngle;
  const fillRef = React.useRef<SVGPathElement>(null);
  const zoneRefs = React.useRef<(SVGPathElement | null)[]>([]);

  const fillD = (p: number) => arcStrokePath(cx, cy, radius, startAngle, startAngle + p * sweep);
  const zoneD = (z: GaugeZone, p: number) => {
    const from = clamp01(z.from / 100);
    const to = Math.min(clamp01(z.to / 100), p);
    return to > from
      ? arcStrokePath(cx, cy, radius, startAngle + from * sweep, startAngle + to * sweep)
      : "";
  };

  useMotionValueApply(progress, (p) => {
    fillRef.current?.setAttribute("d", fillD(p));
    zones?.forEach((z, i) => {
      zoneRefs.current[i]?.setAttribute("d", zoneD(z, p));
    });
  });

  const p0 = progress.get();
  return (
    <g data-slot="gauge-arc">
      <path
        d={arcStrokePath(cx, cy, radius, startAngle, endAngle)}
        fill="none"
        stroke={trackColor}
        strokeLinecap="round"
        strokeOpacity={trackOpacity}
        strokeWidth={thickness}
      />
      <g filter={glowFilterId ? `url(#${glowFilterId})` : undefined}>
        <path
          d={fillD(p0)}
          data-slot="gauge-arc-fill"
          fill="none"
          ref={fillRef}
          stroke={fill}
          strokeLinecap="round"
          strokeOpacity={fillOpacity}
          strokeWidth={thickness}
        />
        {zones?.map((z, i) => (
          <path
            d={zoneD(z, p0)}
            fill="none"
            key={`${z.from}-${z.to}-${z.color}`}
            ref={(el) => {
              zoneRefs.current[i] = el;
            }}
            stroke={z.color}
            strokeOpacity={fillOpacity}
            strokeWidth={thickness}
          />
        ))}
      </g>
    </g>
  );
}

/** SVG sector for the `radial` and `none` gradients (patterns welcome). */
function GaugeSector({
  cx,
  cy,
  radius,
  startAngle,
  endAngle,
  progress,
  options,
}: LayerProps & { radius: number; options: GaugeSectorOptions & { color: string } }) {
  const { gradient = "conic", color, opacity = 0.85, innerRadius = 0 } = options;
  const gradientId = `gauge-sector-${useDomId()}`;
  const ref = React.useRef<SVGPathElement>(null);
  const r0 = radius * clamp01(innerRadius);
  const sweep = endAngle - startAngle;
  const d = (p: number) =>
    annularSectorPath(cx, cy, r0, radius, startAngle, startAngle + p * sweep);

  useMotionValueApply(progress, (p) => {
    ref.current?.setAttribute("d", d(p));
  });

  const isRadial = gradient === "radial";
  return (
    <g data-slot="gauge-sector">
      {isRadial ? (
        <defs>
          <radialGradient cx={cx} cy={cy} gradientUnits="userSpaceOnUse" id={gradientId} r={radius}>
            <stop offset="0%" stopColor={color} stopOpacity={0} />
            <stop
              offset={`${Math.round((r0 / radius) * 100)}%`}
              stopColor={color}
              stopOpacity={0.04}
            />
            <stop offset="100%" stopColor={color} stopOpacity={opacity} />
          </radialGradient>
        </defs>
      ) : null}
      <path
        d={d(progress.get())}
        fill={isRadial ? `url(#${gradientId})` : color}
        fillOpacity={isRadial ? 1 : opacity}
        ref={ref}
      />
    </g>
  );
}

/**
 * Conic sector: SVG has no conic gradient, so this is an HTML layer behind the SVG with a CSS
 * `conic-gradient`, clipped to the sector path on each frame. A mirrored gauge flips the layer.
 */
function GaugeConicSector({
  cx,
  cy,
  radius,
  startAngle,
  endAngle,
  progress,
  options,
  mirror,
}: LayerProps & {
  radius: number;
  options: GaugeSectorOptions & { color: string };
  mirror: boolean;
}) {
  const { color, opacity = 0.85, innerRadius = 0 } = options;
  const ref = React.useRef<HTMLDivElement>(null);
  const r0 = radius * clamp01(innerRadius);
  const sweep = endAngle - startAngle;

  // CSS conic 0deg points up; SVG 0deg points right.
  const style = (p: number) => {
    const deg = p * sweep;
    const path = annularSectorPath(cx, cy, r0, radius, startAngle, startAngle + deg);
    return {
      background: `conic-gradient(from ${startAngle + 90}deg at ${cx}px ${cy}px, transparent 0deg, ${color} ${Math.max(deg, 0.01)}deg, transparent ${Math.max(deg, 0.01)}deg)`,
      clipPath: path ? `path("${path}")` : "inset(50%)",
    };
  };

  useMotionValueApply(progress, (p) => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const next = style(p);
    el.style.background = next.background;
    el.style.clipPath = next.clipPath;
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      data-slot="gauge-sector"
      ref={ref}
      style={{
        ...style(progress.get()),
        opacity,
        transform: mirror ? "scaleX(-1)" : undefined,
      }}
    />
  );
}

function GaugeProgressRing({
  cx,
  cy,
  radius,
  size,
  startAngle,
  endAngle,
  progress,
  options,
  glowFilterId,
}: LayerProps & {
  /** Centerline radius */
  radius: number;
  size: number;
  options: GaugeProgressRingOptions & { color: string };
  glowFilterId?: string;
}) {
  const { color, trackColor = MUTED, trackOpacity = 0.35, width = 0.01 } = options;
  const activeRef = React.useRef<SVGPathElement>(null);
  const restRef = React.useRef<SVGPathElement>(null);
  const sweep = endAngle - startAngle;
  const at = (p: number) => startAngle + p * sweep;

  useMotionValueApply(progress, (p) => {
    activeRef.current?.setAttribute("d", arcStrokePath(cx, cy, radius, startAngle, at(p)));
    restRef.current?.setAttribute("d", arcStrokePath(cx, cy, radius, at(p), endAngle));
  });

  const p0 = progress.get();
  const strokeWidth = Math.max(1, size * width);
  return (
    <g data-slot="gauge-ring">
      <path
        d={arcStrokePath(cx, cy, radius, at(p0), endAngle)}
        fill="none"
        ref={restRef}
        stroke={paint(trackColor)}
        strokeOpacity={trackOpacity}
        strokeWidth={strokeWidth}
      />
      <path
        d={arcStrokePath(cx, cy, radius, startAngle, at(p0))}
        fill="none"
        filter={glowFilterId ? `url(#${glowFilterId})` : undefined}
        ref={activeRef}
        stroke={color}
        strokeWidth={strokeWidth}
      />
    </g>
  );
}

function GaugeDots({
  cx,
  cy,
  outerRadius,
  size,
  startAngle,
  endAngle,
  progress,
  options,
}: LayerProps & {
  /** Radius of the outermost ring */
  outerRadius: number;
  size: number;
  options: GaugeDotsOptions & { color: string };
}) {
  const {
    rings = 5,
    spacing = 0.03,
    radius = 1.6,
    color,
    dimOpacity = 0.12,
    litOpacity = 0.9,
    fadeInward = true,
  } = options;
  const step = Math.max(4, size * spacing);
  const sweep = endAngle - startAngle;
  const sweepRad = (sweep * Math.PI) / 180;
  const ringCount = Math.max(1, Math.round(rings));

  const dots: { x: number; y: number; t: number; weight: number }[] = [];
  for (let k = 0; k < ringCount; k++) {
    const r = outerRadius - k * step;
    if (r <= step) {
      break;
    }
    const count = Math.max(2, Math.round((sweepRad * r) / step));
    const weight = fadeInward ? 1 - (k / ringCount) * 0.6 : 1;
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const [x, y] = polar(cx, cy, r, startAngle + t * sweep);
      dots.push({ x, y, t, weight });
    }
  }

  const refs = React.useRef<(SVGCircleElement | null)[]>([]);
  const opacityAt = (p: number, t: number, weight: number) => {
    const lit = clamp01((p - t) * 60 + 1);
    return (dimOpacity + (litOpacity - dimOpacity) * lit) * weight;
  };

  useMotionValueApply(progress, (p) => {
    dots.forEach((dot, i) => {
      refs.current[i]?.setAttribute("fill-opacity", String(opacityAt(p, dot.t, dot.weight)));
    });
  });

  const p0 = progress.get();
  return (
    <g data-slot="gauge-dots">
      {dots.map((dot, i) => (
        <circle
          cx={dot.x}
          cy={dot.y}
          fill={color}
          fillOpacity={opacityAt(p0, dot.t, dot.weight)}
          key={i}
          r={radius}
          ref={(el) => {
            refs.current[i] = el;
          }}
        />
      ))}
    </g>
  );
}

function GaugeCenterDisc({
  cx,
  cy,
  size,
  options,
}: {
  cx: number;
  cy: number;
  size: number;
  options: GaugeCenterDiscOptions;
}) {
  const {
    radius = 0.19,
    fill = BACKGROUND,
    stroke = FOREGROUND,
    strokeOpacity = 0.75,
    strokeWidth = 3,
  } = options;
  return (
    <circle
      cx={cx}
      cy={cy}
      data-slot="gauge-disc"
      fill={paint(fill)}
      r={size * radius}
      stroke={paint(stroke)}
      strokeOpacity={strokeOpacity}
      strokeWidth={strokeWidth}
    />
  );
}

function GaugeGlowFilter({ id, options }: { id: string; options: GaugeGlowOptions }) {
  const { blur = 6, intensity = 0.8 } = options;
  return (
    <filter height="200%" id={id} width="200%" x="-50%" y="-50%">
      <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation={blur} />
      <feComponentTransfer in="blur" result="glow">
        <feFuncA slope={intensity} type="linear" />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="glow" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  );
}

// ---------------------------------------------------------------------------------------------
// Ruler and needle
// ---------------------------------------------------------------------------------------------

function GaugeRuler({
  cx,
  cy,
  size,
  anchorRadius,
  startAngle,
  endAngle,
  progress,
  options,
  mirror,
  formatNumber,
}: LayerProps & {
  size: number;
  /** Track edge the ruler hangs from (inner edge for inside, outer for outside) */
  anchorRadius: number;
  options: GaugeRulerOptions;
  mirror: boolean;
  formatNumber: (value: number) => string;
}) {
  const {
    position = "inside",
    ticks = 50,
    majorEvery = 5,
    color = FOREGROUND,
    majorLength = 0.05,
    minorLength = 0.028,
    gap = 0.028,
    highlightActive = true,
  } = options;
  const labels = resolveRulerLabels(options.labels);
  const intervals = Math.max(1, Math.round(ticks));
  const every = Math.max(1, Math.round(majorEvery));
  const dir = position === "outside" ? 1 : -1;
  const rStart = anchorRadius + dir * size * gap;
  const refs = React.useRef<(SVGLineElement | null)[]>([]);

  useMotionValueApply(progress, (p) => {
    for (let j = 0; j <= intervals; j++) {
      const el = refs.current[j];
      if (!el) {
        continue;
      }
      const major = j % every === 0;
      const dim = major ? RULER_OPACITY.majorDim : RULER_OPACITY.minorDim;
      const lit = major ? RULER_OPACITY.majorLit : RULER_OPACITY.minorLit;
      // Ramp over half an interval so ticks light as the fill reaches them.
      const t = highlightActive ? clamp01((p - j / intervals) * intervals * 2 + 1) : 0;
      el.setAttribute("stroke-opacity", String(dim + (lit - dim) * t));
    }
  });

  const sweep = endAngle - startAngle;
  const fontSize = rulerFontSize(size);
  const labelRadius = rStart + dir * (size * majorLength + fontSize * (dir > 0 ? 1 : 1.1));
  const min = labels?.min ?? 0;
  const max = labels?.max ?? 100;
  const format = labels?.format ?? ((v: number) => formatNumber(Math.round(v * 100) / 100));

  return (
    <g data-slot="gauge-ruler">
      {Array.from({ length: intervals + 1 }, (_, j) => {
        const major = j % every === 0;
        const rad = ((startAngle + (j / intervals) * sweep) * Math.PI) / 180;
        const len = size * (major ? majorLength : minorLength);
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        return (
          <line
            key={j}
            ref={(el) => {
              refs.current[j] = el;
            }}
            stroke={paint(color)}
            strokeLinecap="round"
            strokeOpacity={major ? RULER_OPACITY.majorDim : RULER_OPACITY.minorDim}
            strokeWidth={major ? 1.75 : 1}
            x1={cx + cos * rStart}
            x2={cx + cos * (rStart + dir * len)}
            y1={cy + sin * rStart}
            y2={cy + sin * (rStart + dir * len)}
          />
        );
      })}
      {labels
        ? Array.from({ length: intervals + 1 }, (_, j) => {
            const isEnd = j === 0 || j === intervals;
            const show = labels.show === "ends" ? isEnd : j % every === 0 || isEnd;
            if (!show) {
              return null;
            }
            const t = j / intervals;
            const rad = ((startAngle + t * sweep) * Math.PI) / 180;
            const x = cx + Math.cos(rad) * labelRadius;
            return (
              <text
                dominantBaseline="central"
                fill={paint(labels.color ?? FOREGROUND)}
                fillOpacity={labels.color ? 1 : 0.72}
                fontSize={fontSize}
                key={`label-${j}`}
                style={{ fontVariantNumeric: "tabular-nums", unicodeBidi: "plaintext" }}
                textAnchor="middle"
                // The drawing is mirrored; the text is turned back to read as written.
                transform={mirror ? `translate(${2 * x} 0) scale(-1 1)` : undefined}
                x={x}
                y={cy + Math.sin(rad) * labelRadius}
              >
                {format(min + t * (max - min))}
              </text>
            );
          })
        : null}
    </g>
  );
}

function GaugeNeedle({
  cx,
  cy,
  reach,
  startAngle,
  endAngle,
  progress,
  options,
}: LayerProps & {
  /** Distance from center to needle tip */
  reach: number;
  options: GaugeNeedleOptions;
}) {
  const {
    variant = "gradient",
    color: colorOption = FOREGROUND,
    width = NEEDLE_DEFAULT_WIDTH[variant],
    length = 0.55,
    pivot = false,
  } = options;
  const color = paint(colorOption);
  const gradientId = `gauge-needle-${useDomId()}`;
  const groupRef = React.useRef<SVGGElement>(null);

  const angleAt = (p: number) => startAngle + p * (endAngle - startAngle);
  const transformAt = (p: number) => `translate(${cx} ${cy}) rotate(${angleAt(p)})`;

  useMotionValueApply(progress, (p) => {
    groupRef.current?.setAttribute("transform", transformAt(p));
  });

  const tip = reach;
  const base = reach * (1 - Math.min(1, Math.max(0.05, length)));
  const span = tip - base;
  const half = width / 2;

  let shape: React.ReactNode;
  switch (variant) {
    case "line":
      shape = (
        <line
          stroke={color}
          strokeLinecap="round"
          strokeWidth={width}
          // Keep the round caps inside [base, tip] so the tip never overruns.
          x1={base + half}
          x2={tip - half}
          y1={0}
          y2={0}
        />
      );
      break;
    case "gradient":
      shape = (
        <>
          <defs>
            <linearGradient
              gradientUnits="userSpaceOnUse"
              id={gradientId}
              x1={base}
              x2={tip}
              y1={0}
              y2={0}
            >
              <stop offset="0%" stopColor={color} stopOpacity={0} />
              <stop offset="70%" stopColor={color} stopOpacity={0.7} />
              <stop offset="100%" stopColor={color} stopOpacity={1} />
            </linearGradient>
          </defs>
          {/* Tapered body so the fade reads as light, not a cut-off stroke */}
          <path
            d={`M ${base} ${-half * 0.35} L ${tip - half} ${-half} A ${half} ${half} 0 0 1 ${tip - half} ${half} L ${base} ${half * 0.35} Z`}
            fill={`url(#${gradientId})`}
          />
        </>
      );
      break;
    case "triangle":
      shape = (
        <polygon
          fill={color}
          points={`${base},${-half} ${tip},0 ${base},${half}`}
          stroke={color}
          strokeLinejoin="round"
          strokeWidth={1.25}
        />
      );
      break;
    case "polygon": {
      const shoulder = base + span * 0.22;
      shape = (
        <polygon
          fill={color}
          points={`${base},0 ${shoulder},${-half} ${tip},0 ${shoulder},${half}`}
          stroke={color}
          strokeLinejoin="round"
          strokeWidth={1.25}
        />
      );
      break;
    }
    default:
      shape = null;
  }

  return (
    <g data-slot="gauge-needle">
      <g ref={groupRef} transform={transformAt(progress.get())}>
        {shape}
      </g>
      {pivot ? (
        <>
          <circle cx={cx} cy={cy} fill={color} r={Math.max(4, width * 0.9)} />
          <circle cx={cx} cy={cy} fill={BACKGROUND} r={Math.max(1.5, width * 0.35)} />
        </>
      ) : null}
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Figure and label
// ---------------------------------------------------------------------------------------------

type GaugeFigureProps = {
  value: number;
  label: string;
  formatOptions: ChartStatFlowFormat;
  prefix?: string;
  suffix?: string;
  locale: string;
};

/** The mark of RTL text, and the Hebrew and Arabic letters. */
const RTL_CHARACTER = /[\u200f\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
/** The marks a formatter adds around a number, and spaces: they do not make two figures differ. */
const BIDI_AND_SPACE = /[\u200e\u200f\s]/g;

/** The figure as it is written, with what goes before and after it. */
function formatFigure({ value, formatOptions, prefix, suffix, locale }: GaugeFigureProps): string {
  const number = new Intl.NumberFormat(chartLocale(locale), formatOptions).format(value);
  return `${prefix ?? ""}${number}${suffix ?? ""}`;
}

/**
 * A figure of more than nine characters, such as "428,000 US$" in Arabic, is set smaller so that it
 * stays inside the track of a narrow dial.
 */
const LONG_FIGURE = 9;
const LONG_FIGURE_CLASS = "text-[clamp(0.75rem,18cqw,1.875rem)]";

/**
 * Whether a written figure reads right to left, as a currency in Arabic does. Its parts are boxes
 * in a row, so their order follows this and not the page.
 */
const figureDir = (text: string): Direction => (RTL_CHARACTER.test(text) ? "rtl" : "ltr");

const FIGURE_DIR_CLASS = { ltr: "[direction:ltr]", rtl: "[direction:rtl]" } as const;

/** The figure in the middle of a dial. It counts up from zero when it first comes in. */
function GaugeCenter({
  size,
  instant,
  ...figure
}: GaugeFigureProps & { size: number; instant: boolean }) {
  const [entered, setEntered] = React.useState(instant);
  React.useEffect(() => {
    if (entered) {
      return;
    }
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [entered]);

  // The hole the figure has: a fifth of the gauge or 52 px in radius, less room to breathe.
  const centerSize = Math.max(size * 0.2, 52) * 2 - 16;
  const text = formatFigure(figure);

  return (
    <div
      className={cn(
        CHART_CENTER_CONTAINER_CLASS,
        "flex flex-col items-center justify-center text-center",
      )}
      data-slot="gauge-center"
      style={{ width: centerSize, height: centerSize }}
    >
      <ChartStatFlow
        formatOptions={figure.formatOptions}
        label={figure.label}
        labelClassName={CHART_CENTER_LABEL_CLASS}
        locale={figure.locale}
        prefix={figure.prefix}
        suffix={figure.suffix}
        value={entered || instant ? figure.value : 0}
        valueClassName={cn(
          CHART_CENTER_VALUE_CLASS,
          text.replace(BIDI_AND_SPACE, "").length > LONG_FIGURE && LONG_FIGURE_CLASS,
          FIGURE_DIR_CLASS[figureDir(text)],
        )}
      />
    </div>
  );
}

type GaugeLabelPlacement = "top" | "bottom" | "start" | "end";
type GaugeLabelAlign = "start" | "center" | "end";

const LABEL_ALIGN_CLASS: Record<GaugeLabelAlign, string> = {
  start: "items-start text-start",
  center: "items-center text-center",
  end: "items-end text-end",
};

const INLINE_ALIGN_CLASS: Record<GaugeLabelAlign, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
};

/** The figure of a linear gauge, above, below or beside its track. */
function GaugeLabelLayout({
  placement,
  align,
  figure,
  children,
}: {
  placement: GaugeLabelPlacement;
  align: GaugeLabelAlign;
  figure: GaugeFigureProps | null;
  children: React.ReactNode;
}) {
  if (!figure) {
    return <div className="w-full min-w-0">{children}</div>;
  }
  const stacked = placement === "top" || placement === "bottom";
  const label = (
    <div
      className={cn(
        "flex min-w-0 flex-col",
        stacked ? "w-full" : "shrink-0",
        LABEL_ALIGN_CLASS[align],
      )}
      data-slot="gauge-label"
    >
      <ChartStatFlow
        formatOptions={figure.formatOptions}
        label={figure.label}
        labelClassName="max-w-full truncate text-xs leading-tight"
        locale={figure.locale}
        prefix={figure.prefix}
        suffix={figure.suffix}
        value={figure.value}
        valueClassName={cn(
          "text-3xl font-bold leading-none tabular-nums",
          FIGURE_DIR_CLASS[figureDir(formatFigure(figure))],
        )}
      />
    </div>
  );
  const track = <div className={cn("min-w-0", stacked ? "w-full" : "flex-1")}>{children}</div>;
  const labelFirst = placement === "top" || placement === "start";

  return (
    <div
      className={cn(
        "flex w-full min-w-0",
        stacked ? "flex-col gap-3" : cn("items-center gap-4", INLINE_ALIGN_CLASS[align]),
      )}
    >
      {labelFirst ? label : track}
      {labelFirst ? track : label}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Notches
// ---------------------------------------------------------------------------------------------

/** An id that is safe inside `url(#…)`. */
function useDomId() {
  return React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

function GaugeNotchSvg({
  notches,
  width,
  height,
  notchCornerRadius,
  cornerDepth,
  geometryScrubbing,
  fillProgress,
  trackEnter,
  defsChildren,
  themeGradient,
  inactiveFillOpacity,
  activeFillOpacity,
  resolveBgFill,
  resolveActiveFill,
  overlay,
  underlay,
  extraDefs,
  activeFilterId,
  mirror,
}: {
  notches: ComputedNotch[];
  width: number;
  height: number;
  notchCornerRadius: number;
  cornerDepth: number;
  geometryScrubbing: boolean;
  /** Lit notch count (fractional while sweeping) */
  fillProgress: MotionValue<number>;
  /** Fade the track in on mount */
  trackEnter: boolean;
  defsChildren: React.ReactNode[];
  themeGradient: { id: string; stops: readonly [string, string] } | null;
  inactiveFillOpacity: number;
  activeFillOpacity: number;
  resolveBgFill: (index: number) => string;
  resolveActiveFill: (notch: ComputedNotch) => string;
  /** Ruler and needle layers drawn above the notches */
  overlay?: React.ReactNode;
  /** Sector and dots layers drawn beneath the notches */
  underlay?: React.ReactNode;
  extraDefs?: React.ReactNode;
  /** Filter (such as the glow) applied to the lit notches */
  activeFilterId?: string;
  mirror: boolean;
}) {
  const activeRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const litAt = (progress: number, index: number) => clamp01(progress - index) * activeFillOpacity;

  // One subscription drives every notch: no per-frame React renders.
  useMotionValueApply(fillProgress, (progress) => {
    for (const notch of notches) {
      activeRefs.current[notch.index]?.setAttribute(
        "fill-opacity",
        String(litAt(progress, notch.index)),
      );
    }
  });

  const paths = notches.map((notch) => ({
    notch,
    d: createNotchPath(notch.points, notchCornerRadius, cornerDepth),
  }));
  const initialProgress = fillProgress.get();
  const animateTrack = trackEnter && !geometryScrubbing;

  return (
    <svg
      aria-hidden="true"
      className="relative block w-full overflow-visible"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
    >
      {defsChildren.length > 0 || themeGradient || extraDefs ? (
        <defs>
          {extraDefs}
          {themeGradient ? (
            <linearGradient id={themeGradient.id} x1="0%" x2="100%" y1="0%" y2="0%">
              <stop offset="0%" stopColor={themeGradient.stops[0]} />
              <stop offset="100%" stopColor={themeGradient.stops[1]} />
            </linearGradient>
          ) : null}
          {defsChildren}
        </defs>
      ) : null}
      <g transform={mirror ? `translate(${width} 0) scale(-1 1)` : undefined}>
        {underlay}
        <m.g
          animate={{ opacity: 1 }}
          initial={animateTrack ? { opacity: 0 } : false}
          transition={GAUGE_TRACK_ENTER_TRANSITION}
        >
          {paths.map(({ notch, d }) => (
            <path
              d={d}
              data-slot="gauge-notch"
              fill={resolveBgFill(notch.index)}
              fillOpacity={inactiveFillOpacity}
              key={`bg-${notch.index}`}
            />
          ))}
        </m.g>
        <g filter={activeFilterId ? `url(#${activeFilterId})` : undefined}>
          {paths.map(({ notch, d }) => (
            <path
              d={d}
              data-slot="gauge-notch-fill"
              fill={resolveActiveFill(notch)}
              fillOpacity={litAt(initialProgress, notch.index)}
              key={`active-${notch.index}`}
              ref={(el) => {
                activeRefs.current[notch.index] = el;
              }}
            />
          ))}
        </g>
        {overlay ? (
          <m.g
            animate={{ opacity: 1 }}
            initial={animateTrack ? { opacity: 0 } : false}
            transition={GAUGE_TRACK_ENTER_TRANSITION}
          >
            {overlay}
          </m.g>
        ) : null}
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------
// Fill and motion
// ---------------------------------------------------------------------------------------------

type GaugeInnerProps = {
  value: number;
  width: number;
  height: number;
  totalNotches: number;
  spacing: number;
  notchCornerRadius: number;
  notchLengthPercent: number;
  useGradient: boolean;
  activeGradient?: readonly [string, string];
  inactiveGradient?: readonly [string, string];
  inactiveFill?: string;
  activeFill?: string;
  inactiveFillOpacity?: number;
  activeFillOpacity?: number;
  defsChildren: React.ReactNode[];
  colors?: readonly string[];
  palette: ChartPalette;
  enterTransition?: Transition;
  enterStaggerScale: number;
  geometryScrubbing: boolean;
  mirror: boolean;
  instant: boolean;
};

function useGaugeFillState({
  useGradient,
  activeGradient,
  inactiveGradient,
  inactiveFill,
  activeFill,
  inactiveFillOpacity,
  activeFillOpacity,
  colors,
  palette,
}: GaugeInnerProps) {
  const themeActiveGradientId = `gauge-theme-active-${useDomId()}`;
  // The series color of the gauge, and the last of the five, which the gradient runs to.
  const series = resolveColor(undefined, 0, palette, colors);
  const stops: readonly [string, string] = [series, resolveColor(undefined, 4, palette, colors)];

  const hasCustomInactive = inactiveFill !== undefined && inactiveFill.length > 0;
  const hasCustomActive = activeFill !== undefined && activeFill.length > 0;
  const useThemePaletteGradient = useGradient && activeGradient === undefined;
  // Only read when `useGradient` has colors of its own (without `activeGradient` the theme paints).
  const [activeGrad0, activeGrad1] = activeGradient ?? ["", ""];
  const [inactiveGrad0, inactiveGrad1] = inactiveGradient ?? [activeGrad0, activeGrad1];

  return {
    themeActiveGradientId,
    series,
    hasCustomInactive,
    hasCustomActive,
    activeFill: hasCustomActive ? paint(activeFill) : undefined,
    inactiveFill: hasCustomInactive ? paint(inactiveFill) : undefined,
    activeGrad0,
    activeGrad1,
    inactiveGrad0,
    inactiveGrad1,
    useThemePaletteGradient,
    themeGradient: useThemePaletteGradient ? { id: themeActiveGradientId, stops } : null,
    solidGradientStops: useThemePaletteGradient ? stops : ([activeGrad0, activeGrad1] as const),
    resolvedActiveFillOpacity: activeFillOpacity ?? DEFAULT_ACTIVE_FILL_OPACITY,
    resolvedInactiveFillOpacity: inactiveFillOpacity ?? DEFAULT_INACTIVE_FILL_OPACITY,
    /** The color of the notch at `t` along the track, for a gradient of your own colors. */
    colorAt: (t: number) =>
      useGradient && !useThemePaletteGradient
        ? interpolateGaugeHex(activeGrad0, activeGrad1, t)
        : series,
  };
}

function useGaugeMotion({
  value,
  activeNotches,
  enterTransition,
  enterStaggerScale,
  instant,
}: {
  value: number;
  activeNotches: number;
  enterTransition?: Transition;
  enterStaggerScale: number;
  instant: boolean;
}) {
  const transition = enterTransition ?? DEFAULT_GAUGE_SWEEP_TRANSITION;
  const stagger = Math.max(0.25, Math.min(2.5, enterStaggerScale));
  const enterDelay = FILL_ENTER_DELAY * stagger;
  // Notches snap to whole counts at rest; the needle and the ruler track the exact value.
  const fillProgress = useGaugeSweep({ target: activeNotches, transition, enterDelay, instant });
  const valueProgress = useGaugeSweep({
    target: clamp01(value / 100),
    transition,
    enterDelay,
    instant,
  });
  return { fillProgress, valueProgress, trackEnter: !instant };
}

// ---------------------------------------------------------------------------------------------
// Arc
// ---------------------------------------------------------------------------------------------

type ArcLayout = ReturnType<typeof computeArcLayout>;

type ArcLayerProps = LayerProps & {
  size: number;
  layout: ArcLayout;
  arcStyle: GaugeArcStyle;
  activeFilterId?: string;
  rulerOptions: GaugeRulerOptions | null;
  needleOptions: GaugeNeedleOptions | null;
  ringOptions: (GaugeProgressRingOptions & { color: string }) | null;
  /** SVG-rendered sector only (the conic one is an HTML layer) */
  sectorOptions: (GaugeSectorOptions & { color: string }) | null;
  dotsOptions: (GaugeDotsOptions & { color: string }) | null;
  discOptions: GaugeCenterDiscOptions | null;
  zones: readonly GaugeZone[] | undefined;
  solidFill: string;
  fillOpacity: number;
  trackColor: string;
  trackOpacity: number;
  mirror: boolean;
  formatNumber: (value: number) => string;
};

/** Layers beneath the notches: sector, dots, solid arc. */
function ArcUnderlay(props: ArcLayerProps) {
  const { cx, cy, size, startAngle, endAngle, progress, layout } = props;
  const shared = { cx, cy, startAngle, endAngle, progress };
  return (
    <>
      {props.sectorOptions ? (
        <GaugeSector {...shared} options={props.sectorOptions} radius={layout.outerRadius} />
      ) : null}
      {props.dotsOptions ? (
        <GaugeDots
          {...shared}
          options={props.dotsOptions}
          outerRadius={layout.dotsRadius}
          size={size}
        />
      ) : null}
      {props.arcStyle === "solid" ? (
        <GaugeSolidArc
          {...shared}
          fill={props.solidFill}
          fillOpacity={props.fillOpacity}
          glowFilterId={props.activeFilterId}
          radius={layout.outerRadius - layout.solidThickness / 2}
          thickness={layout.solidThickness}
          trackColor={props.trackColor}
          trackOpacity={props.trackOpacity}
          zones={layout.zoneFill}
        />
      ) : null}
    </>
  );
}

/** Layers above the notches: ring, zone band, ruler, needle, disc. */
function ArcOverlay(props: ArcLayerProps) {
  const { cx, cy, size, startAngle, endAngle, progress, layout } = props;
  const shared = { cx, cy, startAngle, endAngle, progress };
  return (
    <>
      {props.ringOptions ? (
        <GaugeProgressRing
          {...shared}
          glowFilterId={props.activeFilterId}
          options={props.ringOptions}
          radius={layout.ringRadius}
          size={size}
        />
      ) : null}
      {layout.showZoneBand && props.zones ? (
        <GaugeZoneBands
          cx={cx}
          cy={cy}
          endAngle={endAngle}
          radius={layout.zoneBandRadius}
          size={size}
          startAngle={startAngle}
          zones={props.zones}
        />
      ) : null}
      {props.rulerOptions ? (
        <GaugeRuler
          {...shared}
          anchorRadius={layout.rulerOutside ? layout.outsideRulerAnchor : layout.innerRadius}
          formatNumber={props.formatNumber}
          mirror={props.mirror}
          options={props.rulerOptions}
          size={size}
        />
      ) : null}
      {props.needleOptions ? (
        <GaugeNeedle {...shared} options={props.needleOptions} reach={layout.needleReach} />
      ) : null}
      {props.discOptions ? (
        <GaugeCenterDisc cx={cx} cy={cy} options={props.discOptions} size={size} />
      ) : null}
    </>
  );
}

/** Glow filter and the start to end gradient for the solid arc. */
function ArcDefs({
  cx,
  cy,
  radius,
  glowId,
  glowOptions,
  solidGradientId,
  stops,
}: {
  cx: number;
  cy: number;
  radius: number;
  glowId: string;
  glowOptions: GaugeGlowOptions | null;
  solidGradientId?: string;
  stops: readonly [string, string];
}) {
  return (
    <>
      {glowOptions ? <GaugeGlowFilter id={glowId} options={glowOptions} /> : null}
      {solidGradientId ? (
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id={solidGradientId}
          x1={cx - radius}
          x2={cx + radius}
          y1={cy}
          y2={cy}
        >
          <stop offset="0%" stopColor={stops[0]} />
          <stop offset="100%" stopColor={stops[1]} />
        </linearGradient>
      ) : null}
    </>
  );
}

type GaugeArcProps = GaugeInnerProps & {
  uniformWidth: boolean;
  startAngle: number;
  endAngle: number;
  figure: GaugeFigureProps | null;
  formatNumber: (value: number) => string;
  ruler?: boolean | GaugeRulerOptions;
  needle?: boolean | GaugeNeedleVariant | GaugeNeedleOptions;
  arcStyle: GaugeArcStyle;
  arcThickness: number;
  zones?: readonly GaugeZone[];
  zoneDisplay: GaugeZoneDisplay;
  sector?: boolean | GaugeSectorOptions;
  progressRing?: boolean | GaugeProgressRingOptions;
  dots?: boolean | GaugeDotsOptions;
  glow?: boolean | GaugeGlowOptions;
  centerDisc?: boolean | GaugeCenterDiscOptions;
};

function GaugeArcInner(props: GaugeArcProps) {
  const {
    value,
    totalNotches,
    spacing,
    notchCornerRadius,
    uniformWidth,
    width,
    height,
    startAngle,
    endAngle,
    useGradient,
    figure,
    notchLengthPercent,
    geometryScrubbing,
    ruler,
    needle,
    arcStyle,
    arcThickness,
    zones,
    zoneDisplay,
    sector,
    progressRing,
    dots,
    glow,
    centerDisc,
    mirror,
  } = props;

  const fillState = useGaugeFillState(props);
  const { series } = fillState;

  const size = Math.min(width, height);
  const centerX = width / 2;
  const centerY = height / 2;

  const colored = <T extends { color?: string }>(options: T | null) =>
    options ? { ...options, color: options.color ? paint(options.color) : series } : null;

  const rulerOptions = resolveOptions<GaugeRulerOptions>(ruler);
  const needleOptions = resolveNeedleOptions(needle);
  const ringOptions = colored(resolveOptions<GaugeProgressRingOptions>(progressRing));
  const dotsOptions = colored(resolveOptions<GaugeDotsOptions>(dots));
  const glowOptions = resolveOptions<GaugeGlowOptions>(glow);
  const discOptions = resolveOptions<GaugeCenterDiscOptions>(centerDisc);
  const layout = computeArcLayout({
    size,
    rulerOptions,
    ringOptions,
    zones,
    zoneDisplay,
    notchLengthPercent,
    arcStyle,
    arcThickness,
    needleTip: needleOptions?.tip,
  });
  const { outerRadius, innerRadius, notchLength } = layout;
  const sectorOptions = colored(
    fitSectorToDisc(resolveOptions<GaugeSectorOptions>(sector), discOptions, size, outerRadius),
  );

  const glowId = `gauge-glow-${useDomId()}`;
  const solidGradientId = `${glowId}-solid`;
  const activeFilterId = glowOptions ? glowId : undefined;

  const activeNotches = arcStyle === "notches" ? Math.round((value / 100) * totalNotches) : 0;
  const motion = useGaugeMotion({
    value,
    activeNotches,
    enterTransition: props.enterTransition,
    enterStaggerScale: props.enterStaggerScale,
    instant: props.instant,
  });

  const notches = arcNotches({
    count: arcStyle === "notches" ? totalNotches : 0,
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
    colorAt: fillState.colorAt,
  });

  const resolveBgFill = (notchIndex: number) =>
    resolveGaugeBgFill({
      notchIndex,
      totalNotches,
      hasCustomInactive: fillState.hasCustomInactive,
      inactiveFill: fillState.inactiveFill,
      useThemePaletteGradient: fillState.useThemePaletteGradient,
      useGradient,
      inactiveGrad0: fillState.inactiveGrad0,
      inactiveGrad1: fillState.inactiveGrad1,
      trackFill: TRACK_COLOR,
      themeFill: series,
      linearMode: false,
    });

  const resolveActiveFill = (notch: ComputedNotch) =>
    zoneColorAt(layout.zoneFill, (notch.index + 0.5) / Math.max(1, totalNotches)) ??
    resolveGaugeActiveFill({
      notch,
      hasCustomActive: fillState.hasCustomActive,
      activeFill: fillState.activeFill,
      useThemePaletteGradient: fillState.useThemePaletteGradient,
      themeActiveGradientId: fillState.themeActiveGradientId,
      useGradient,
      activeFillSolid: series,
    });

  const solidUsesGradient = useGradient && !fillState.hasCustomActive;
  const solidFill =
    fillState.activeFill ?? (solidUsesGradient ? `url(#${solidGradientId})` : series);
  const isConic = (sectorOptions?.gradient ?? "conic") === "conic";

  const layerProps: ArcLayerProps = {
    cx: centerX,
    cy: centerY,
    size,
    startAngle,
    endAngle,
    progress: motion.valueProgress,
    layout,
    arcStyle,
    activeFilterId,
    rulerOptions,
    needleOptions,
    ringOptions,
    sectorOptions: isConic ? null : sectorOptions,
    dotsOptions,
    discOptions,
    zones,
    solidFill,
    fillOpacity: fillState.resolvedActiveFillOpacity,
    trackColor: fillState.inactiveFill ?? TRACK_COLOR,
    trackOpacity: fillState.resolvedInactiveFillOpacity,
    mirror,
    formatNumber: props.formatNumber,
  };

  const extraDefs =
    glowOptions || solidUsesGradient ? (
      <ArcDefs
        cx={centerX}
        cy={centerY}
        glowId={glowId}
        glowOptions={glowOptions}
        radius={outerRadius}
        solidGradientId={solidUsesGradient ? solidGradientId : undefined}
        stops={fillState.solidGradientStops}
      />
    ) : null;

  return (
    <div className="relative w-full" style={{ height, width }}>
      {isConic && sectorOptions ? (
        <GaugeConicSector
          cx={centerX}
          cy={centerY}
          endAngle={endAngle}
          mirror={mirror}
          options={sectorOptions}
          progress={motion.valueProgress}
          radius={outerRadius}
          startAngle={startAngle}
        />
      ) : null}
      <GaugeNotchSvg
        activeFillOpacity={fillState.resolvedActiveFillOpacity}
        activeFilterId={activeFilterId}
        cornerDepth={notchLength}
        defsChildren={props.defsChildren}
        extraDefs={extraDefs}
        fillProgress={motion.fillProgress}
        geometryScrubbing={geometryScrubbing}
        height={height}
        inactiveFillOpacity={fillState.resolvedInactiveFillOpacity}
        mirror={mirror}
        notchCornerRadius={notchCornerRadius}
        notches={notches}
        overlay={<ArcOverlay {...layerProps} />}
        resolveActiveFill={resolveActiveFill}
        resolveBgFill={resolveBgFill}
        themeGradient={fillState.themeGradient}
        trackEnter={motion.trackEnter}
        underlay={<ArcUnderlay {...layerProps} />}
        width={width}
      />
      {figure ? (
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
          style={{ paddingTop: size * 0.08 }}
        >
          <GaugeCenter {...figure} instant={props.instant} size={size} />
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Linear
// ---------------------------------------------------------------------------------------------

type GaugeLinearProps = GaugeInnerProps & {
  uniformWidth: boolean;
  notchWidthPercent: number;
};

function GaugeLinearInner(props: GaugeLinearProps) {
  const {
    value,
    totalNotches,
    spacing,
    notchCornerRadius,
    uniformWidth,
    width,
    height,
    useGradient,
    notchLengthPercent,
    notchWidthPercent,
    geometryScrubbing,
    mirror,
  } = props;

  const fillState = useGaugeFillState(props);
  const { series } = fillState;
  const metrics = linearMetrics(height, notchLengthPercent, uniformWidth);

  const activeNotches = Math.round((value / 100) * totalNotches);
  const motion = useGaugeMotion({
    value,
    activeNotches,
    enterTransition: props.enterTransition,
    enterStaggerScale: props.enterStaggerScale,
    instant: props.instant,
  });
  const notches = linearNotches({
    ...metrics,
    totalNotches,
    width,
    spacing,
    notchWidthPercent,
    uniformWidth,
    activeNotches,
    colorAt: fillState.colorAt,
  });

  const resolveBgFill = (notchIndex: number) =>
    resolveGaugeBgFill({
      notchIndex,
      totalNotches,
      hasCustomInactive: fillState.hasCustomInactive,
      inactiveFill: fillState.inactiveFill,
      useThemePaletteGradient: fillState.useThemePaletteGradient,
      useGradient,
      inactiveGrad0: fillState.inactiveGrad0,
      inactiveGrad1: fillState.inactiveGrad1,
      trackFill: TRACK_COLOR,
      themeFill: series,
      linearMode: true,
    });

  const resolveActiveFill = (notch: ComputedNotch) =>
    resolveGaugeActiveFill({
      notch,
      hasCustomActive: fillState.hasCustomActive,
      activeFill: fillState.activeFill,
      useThemePaletteGradient: fillState.useThemePaletteGradient,
      themeActiveGradientId: fillState.themeActiveGradientId,
      useGradient,
      activeFillSolid: series,
    });

  return (
    <div className="relative w-full" style={{ height, width }}>
      <GaugeNotchSvg
        activeFillOpacity={fillState.resolvedActiveFillOpacity}
        cornerDepth={metrics.cornerVerticalDepth}
        defsChildren={props.defsChildren}
        fillProgress={motion.fillProgress}
        geometryScrubbing={geometryScrubbing}
        height={height}
        inactiveFillOpacity={fillState.resolvedInactiveFillOpacity}
        mirror={mirror}
        notchCornerRadius={notchCornerRadius}
        notches={notches}
        resolveActiveFill={resolveActiveFill}
        resolveBgFill={resolveBgFill}
        themeGradient={fillState.themeGradient}
        trackEnter={motion.trackEnter}
        width={width}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------------------------

type GaugeOrientation = "arc" | "linear";

type GaugeProps = {
  /** Arc (default) or horizontal linear notch track */
  orientation?: GaugeOrientation;
  /** Fill level 0–100 */
  value: number;
  /** Number of notches */
  totalNotches?: number;
  /** Percentage of the track reserved for gaps between notches */
  spacing?: number;
  notchCornerRadius?: number;
  /** `true`: rectangular notches. `false`: tapered toward the center or midline */
  uniformWidth?: boolean;
  /** Where the arc starts, in degrees clockwise from 3 o'clock (mirrored in a RTL gauge) */
  startAngle?: number;
  endAngle?: number;
  useGradient?: boolean;
  /** `#rrggbb` stops for the lit notches when `useGradient` */
  activeGradient?: readonly [string, string];
  /** `#rrggbb` stops for the other notches when `useGradient` */
  inactiveGradient?: readonly [string, string];
  /** The figure in the middle or beside the track. Without it there is no label. */
  centerValue?: number;
  /** The words under the figure. "Total" by default. */
  defaultLabel?: string;
  prefix?: string;
  suffix?: string;
  formatOptions?: ChartStatFlowFormat;
  /** Label position for `orientation="linear"`. An arc gauge always writes in the middle. */
  labelPlacement?: GaugeLabelPlacement;
  /** Alignment of the label of a linear gauge along the track, as in a legend */
  labelAlign?: GaugeLabelAlign;
  inactiveFill?: string;
  activeFill?: string;
  inactiveFillOpacity?: number;
  activeFillOpacity?: number;
  /** Definitions for the drawing, such as a `PatternPreset` or a `linearGradient`. */
  children?: React.ReactNode;
  className?: string;
  width?: number;
  height?: number;
  minWidth?: number;
  notchLengthPercent?: number;
  /** Linear only: notch width as % of each slot (default 80) */
  notchWidthPercent?: number;
  /** Linear only: bar thickness in px when responsive (default 24) */
  linearHeight?: number;
  /** Arc only: scale ticks that brighten up to the value. `true` or options. */
  ruler?: boolean | GaugeRulerOptions;
  /** Arc only: a pointer that sweeps to the value. `true`, a variant name or options. */
  needle?: boolean | GaugeNeedleVariant | GaugeNeedleOptions;
  /** Arc only: `notches` (default), a `solid` rounded stroke, or `none`. */
  arcStyle?: GaugeArcStyle;
  /** Arc only: solid stroke thickness as a fraction of size (default 0.035). */
  arcThickness?: number;
  /** Arc only: colored ranges (0–100), such as a red zone. */
  zones?: readonly GaugeZone[];
  /** How zones are drawn. Default `band`. */
  zoneDisplay?: GaugeZoneDisplay;
  /** Arc only: a wedge from the start to the value (conic, radial, flat or a pattern). */
  sector?: boolean | GaugeSectorOptions;
  /** Arc only: a thin value ring around the track. */
  progressRing?: boolean | GaugeProgressRingOptions;
  /** Arc only: concentric rings of dots that light up to the value. */
  dots?: boolean | GaugeDotsOptions;
  /** Arc only: a soft glow on the fill (notches, solid arc, progress ring). */
  glow?: boolean | GaugeGlowOptions;
  /** Arc only: a ringed disc behind the figure. */
  centerDisc?: boolean | GaugeCenterDiscOptions;
  /** The transition of the sweep (and the needle). Default: a spring with no bounce. */
  enterTransition?: Transition;
  /** Scales the delay before the sweep starts (0.25–2.5). */
  enterStaggerScale?: number;
  /** Static paths, for a tool that changes the geometry many times a second. */
  geometryScrubbing?: boolean;
  /**
   * Reading direction. `auto` (default) follows the page. A RTL gauge is the mirror image: it
   * fills from the right and its needle turns counterclockwise.
   */
  dir?: DirProp;
  /** Colors by place. The first fills the gauge. Any CSS color, or `chart-1` to `chart-5`. */
  colors?: readonly string[];
  /** The palette of a gauge without `colors` or `activeFill`. The theme's colors by default. */
  palette?: ChartPalette;
  /** The language numbers are written in. The language of the page by default. */
  locale?: string;
  /** Draw the gauge on a card: a border, a fill and room around it. Transparent by default. */
  surface?: boolean;
  /** The accessible name. The label under the figure names a gauge that has none. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

// What the surface wears in each look of the page's fields, as a Card does. Written out in full:
// Tailwind finds classes by reading the source.
const SURFACE_LOOK = {
  outline: "border-border bg-card",
  soft: "border-transparent bg-card",
  bare: "border-transparent bg-transparent shadow-none",
} as const;

/** What a screen reader is told: the value, and a live line when it changes. */
function useGaugeSpeech(name: string, reading: string) {
  const [spoken, setSpoken] = React.useState({ reading, line: "" });
  if (spoken.reading !== reading) {
    setSpoken({ reading, line: name ? `${name}: ${reading}` : reading });
  }
  return spoken.line;
}

/**
 * A single reading from 0 to 100, as a dial or as a linear track.
 */
function Gauge({
  width: widthProp,
  height: heightProp,
  className,
  minWidth,
  orientation = "arc",
  linearHeight,
  value: valueProp,
  totalNotches = 40,
  spacing = 25,
  notchCornerRadius = 0,
  uniformWidth,
  startAngle = 135,
  endAngle = 405,
  useGradient = false,
  activeGradient,
  inactiveGradient,
  centerValue,
  defaultLabel: labelProp,
  prefix,
  suffix,
  formatOptions = defaultChartStatFlowFormat,
  labelPlacement = "top",
  labelAlign = "start",
  inactiveFill,
  activeFill,
  inactiveFillOpacity,
  activeFillOpacity,
  children,
  notchLengthPercent = 100,
  notchWidthPercent = 80,
  ruler,
  needle,
  arcStyle = "notches",
  arcThickness = 0.035,
  zones: zonesProp,
  zoneDisplay = "band",
  sector,
  progressRing,
  dots,
  glow,
  centerDisc,
  enterTransition,
  enterStaggerScale = 1,
  geometryScrubbing = false,
  dir: dirProp = "auto",
  colors,
  palette = "theme",
  locale,
  surface = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: GaugeProps) {
  const messages = useMessages();
  const look = useFieldLook({});
  const language = useLocale();
  const tag = locale ?? language;
  const formatters = React.useMemo(() => createFormatters(tag), [tag]);
  const reducedMotion = usePrefersReducedMotion();
  const instant = reducedMotion || geometryScrubbing;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const zonesId = `gauge-zones-${useDomId()}`;

  const [autoDir, setAutoDir] = React.useState<Direction>("ltr");
  useIsomorphicLayoutEffect(() => {
    if (dirProp !== "auto" || !rootRef.current) {
      return;
    }
    setAutoDir(getComputedStyle(rootRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir: Direction = dirProp === "auto" ? autoDir : dirProp;
  const mirror = dir === "rtl";

  const value = Number.isFinite(valueProp) ? valueProp : 0;
  const zones = zonesProp?.map((zone) => ({ ...zone, color: paint(zone.color) }));
  const isLinear = orientation === "linear";
  const defaultLabel = labelProp ?? messages.gaugeChartTotal;

  const figure: GaugeFigureProps | null =
    centerValue == null
      ? null
      : {
          value: centerValue,
          label: defaultLabel,
          formatOptions,
          prefix,
          suffix,
          locale: tag,
        };

  // Words ---------------------------------------------------------------------------------------
  const shown = Math.min(100, Math.max(0, value));
  const percent = formatters.percent(shown / 100);
  const figureText = figure ? formatFigure(figure) : null;
  const name =
    ariaLabel ?? (ariaLabelledby ? undefined : figure ? defaultLabel : messages.gaugeChartName);
  let reading = percent;
  if (figureText !== null) {
    const figureWords =
      name === defaultLabel ? figureText : messages.gaugeChartFigure(defaultLabel, figureText);
    // A figure that is the share of the scale itself is said once.
    reading =
      figureText.replace(BIDI_AND_SPACE, "") === percent.replace(BIDI_AND_SPACE, "")
        ? figureWords
        : messages.gaugeChartReading(figureWords, percent);
  }
  // The server and the browser ship different versions of the list rules: one isolates each item and
  // the other does not, which React reports as a mismatch. The ranges are drawn without isolates.
  const zoneRanges = formatters
    .list(
      (zones ?? []).map((zone) =>
        messages.gaugeChartZoneRange(
          formatters.percent(clamp01(zone.from / 100)),
          formatters.percent(clamp01(zone.to / 100)),
        ),
      ),
    )
    .replace(ISOLATES, "");
  const zoneAt = zones && zones.length > 0 ? zoneIndexAt(zones, shown) : -1;
  if (zones && zoneAt >= 0) {
    reading = messages.gaugeChartInZone(reading, zoneAt + 1, zones.length);
  }
  const announcement = useGaugeSpeech(name ?? "", reading);

  const named = Boolean(ariaLabel || ariaLabelledby || centerValue != null);
  React.useEffect(() => {
    if (!named) {
      warnOnce("gaugeChartNeedsName");
    }
  }, [named]);

  // Drawing -------------------------------------------------------------------------------------
  const defsChildren = React.Children.toArray(children).filter(React.isValidElement);
  const inner: Omit<GaugeInnerProps, "width" | "height"> = {
    value,
    totalNotches,
    spacing,
    notchCornerRadius,
    notchLengthPercent,
    useGradient,
    activeGradient,
    inactiveGradient,
    inactiveFill,
    activeFill,
    inactiveFillOpacity,
    activeFillOpacity,
    defsChildren,
    colors,
    palette,
    enterTransition,
    enterStaggerScale,
    geometryScrubbing,
    mirror,
    instant,
  };

  const arc = (width: number, height: number) => (
    <GaugeArcInner
      {...inner}
      arcStyle={arcStyle}
      arcThickness={arcThickness}
      centerDisc={centerDisc}
      dots={dots}
      endAngle={endAngle}
      figure={figure}
      formatNumber={formatters.number}
      glow={glow}
      height={height}
      needle={needle}
      progressRing={progressRing}
      ruler={ruler}
      sector={sector}
      startAngle={startAngle}
      uniformWidth={uniformWidth ?? false}
      width={width}
      zoneDisplay={zoneDisplay}
      zones={zones}
    />
  );

  const resolvedMinWidth = minWidth ?? (isLinear ? 200 : 300);
  const resolvedLinearHeight = linearHeight ?? DEFAULT_LINEAR_GAUGE_HEIGHT;
  const fixedArc = !isLinear && widthProp != null && heightProp != null;

  let drawing: React.ReactNode;
  if (isLinear) {
    const trackHeight = heightProp ?? resolvedLinearHeight;
    const track = (width: number) => (
      <GaugeLinearInner
        {...inner}
        height={trackHeight}
        notchWidthPercent={notchWidthPercent}
        uniformWidth={uniformWidth ?? true}
        width={width}
      />
    );
    drawing = (
      <GaugeLabelLayout align={labelAlign} figure={figure} placement={labelPlacement}>
        {widthProp != null ? (
          track(widthProp)
        ) : (
          <div
            className="w-full min-w-0"
            style={{ height: trackHeight, minWidth: resolvedMinWidth }}
          >
            <ParentSize debounceTime={10}>
              {({ width }) => (width > 0 ? track(width) : null)}
            </ParentSize>
          </div>
        )}
      </GaugeLabelLayout>
    );
  } else if (fixedArc) {
    drawing = arc(widthProp, heightProp);
  } else {
    drawing = (
      <div className="mx-auto aspect-[21/16] w-full max-w-[560px]">
        <ParentSize debounceTime={10}>
          {({ width, height }) => (width > 0 && height > 0 ? arc(width, height) : null)}
        </ParentSize>
      </div>
    );
  }

  return (
    <LazyMotion features={domAnimation}>
      <div
        className={cn(
          "relative max-w-full",
          fixedArc ? "inline-flex" : "w-full",
          isLinear && "min-w-0",
          surface &&
            cn(
              "ok-text rounded-(--ok-radius-surface-lg) border p-4 text-card-foreground",
              SURFACE_LOOK[look.variant],
              look.depth && SURFACE_DEPTH[look.variant],
            ),
          className,
        )}
        data-orientation={orientation}
        data-slot="gauge-chart"
        dir={dirProp === "auto" ? undefined : dirProp}
        ref={rootRef}
        style={
          isLinear
            ? widthProp != null
              ? { width: widthProp }
              : undefined
            : fixedArc
              ? undefined
              : { minWidth: resolvedMinWidth }
        }
      >
        <div
          aria-describedby={zones && zones.length > 0 ? zonesId : undefined}
          aria-label={name}
          aria-labelledby={ariaLabelledby}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={shown}
          aria-valuetext={reading}
          className={fixedArc ? undefined : "w-full"}
          data-slot="gauge-meter"
          role="meter"
        >
          {drawing}
        </div>
        {zones && zones.length > 0 ? (
          <p className="sr-only" id={zonesId}>
            {messages.gaugeChartZones(zoneRanges)}
          </p>
        ) : null}
        <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
          {announcement}
        </div>
      </div>
    </LazyMotion>
  );
}

export { Gauge };
export type {
  GaugeArcStyle,
  GaugeCenterDiscOptions,
  GaugeDotsOptions,
  GaugeGlowOptions,
  GaugeLabelAlign,
  GaugeLabelPlacement,
  GaugeNeedleOptions,
  GaugeNeedleVariant,
  GaugeOrientation,
  GaugeProgressRingOptions,
  GaugeProps,
  GaugeRulerLabelOptions,
  GaugeRulerOptions,
  GaugeRulerPosition,
  GaugeSectorOptions,
  GaugeZone,
  GaugeZoneDisplay,
};
