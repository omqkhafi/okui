// SPDX-License-Identifier: Apache-2.0
"use client";

// A map of regions colored by a value, drawn from the GeoJSON the caller gives it: the chart ships no
// map data. The map is geography, so it never mirrors; its controls, tooltip and text follow the
// reading direction of the page.

import type { FeatureCollection, GeoJSON, Geometry } from "geojson";
import { domAnimation, LazyMotion, MotionConfig, type Transition } from "motion/react";
import * as React from "react";

import {
  type ChoroplethCameraController,
  type ChoroplethPerspective,
  type ChoroplethZoomTransition,
  useChoroplethCameraController,
} from "@/components/okui/choropleth-chart-camera";
import {
  type ChoroplethAccessors,
  ChoroplethCameraContext,
  ChoroplethInteractionContext,
  type ChoroplethInteractionContextValue,
  type ChoroplethMarkerEntry,
  type ChoroplethRegistry,
  ChoroplethRegistryContext,
  ChoroplethStableProvider,
  type ChoroplethTooltipData,
  ChoroplethZoomContext,
  useChoropleth,
  useChoroplethCamera,
  useChoroplethZoom,
} from "@/components/okui/choropleth-chart-context";
import { ChoroplethZoomControls } from "@/components/okui/choropleth-chart-controls";
import { ChoroplethDotGrid } from "@/components/okui/choropleth-chart-dot-grid";
import { ChoroplethFeature } from "@/components/okui/choropleth-chart-feature";
import {
  ChoroplethBackground,
  ChoroplethGraticule,
} from "@/components/okui/choropleth-chart-layers";
import { ChoroplethMarker } from "@/components/okui/choropleth-chart-marker";
import {
  ChoroplethTooltip,
  ChoroplethTooltipContent,
} from "@/components/okui/choropleth-chart-tooltip";
import { useChoroplethZoomState, type ZoomInstance } from "@/hooks/okui/use-choropleth-zoom";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { createFormatters, type DirProp, type Direction, type Margin } from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import {
  type ChoroplethFeature as ChoroplethFeatureData,
  type ChoroplethFeatureProperties,
  type ChoroplethMercator,
  type ChoroplethStep,
  type ChoroplethTarget,
  choroplethCssVars,
  createChoroplethMercator,
  fitChoroplethMercator,
  createRegionNames,
  defaultChoroplethColors,
  featureAnchor,
  isoRegionCode,
  projectFeaturePaths,
  projectPoint as projectCoordinates,
  stepChoroplethTarget,
  viewportFadeStops,
} from "@/lib/okui/choropleth-chart-core";
import {
  applyMatrixToPoint,
  choroplethWheelDelta,
  type TransformMatrix,
} from "@/lib/okui/choropleth-zoom-matrix";
import { useElementSize, useIsomorphicLayoutEffect } from "@/lib/okui/polar-core";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

type ChoroplethCollection = FeatureCollection<Geometry, ChoroplethFeatureProperties>;

type ChoroplethChartProps = {
  /** The regions to draw, as a GeoJSON `FeatureCollection`. */
  data: ChoroplethCollection;
  /** The name of the chart for assistive technology. This or `aria-labelledby` is required. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Space round the map in px, in logical sides. None by default. */
  margin?: Partial<Margin>;
  /** How long the reveal lasts, in milliseconds. 800 by default. */
  animationDuration?: number;
  /** The enter transition: a spring or a cubic-bezier tween. */
  enterTransition?: Transition;
  /** A new value plays the reveal again. */
  revealSignature?: string;
  /** Width to height of the chart. `"16 / 9"` by default. */
  aspectRatio?: string;
  /** Projection scale. It follows the width by default. */
  scale?: number;
  /** `[longitude, latitude]` at the middle. `[0, 20]` by default. */
  center?: [number, number];
  /** Where the center lands, in px. The middle of the plot by default. */
  translate?: [number, number];
  /** Drag, wheel, pinch and the plus and minus keys zoom and pan the map. */
  zoomEnabled?: boolean;
  /** The least zoom. 0.5 by default. */
  zoomMin?: number;
  /** The most zoom. 4 by default. */
  zoomMax?: number;
  /** The zoom the map starts at. */
  initialZoom?: TransformMatrix;
  /**
   * Click a region or a marker to fly the camera to it; click it again, the empty map, or press
   * Escape to fly back.
   */
  clickToZoom?: boolean;
  /** The most the camera scales when it focuses a region. 6 by default. */
  focusMaxZoom?: number;
  /** Duration and easing of the flight and of the change of the camera angle. */
  zoomTransition?: ChoroplethZoomTransition;
  /**
   * A 3D camera: one view for the whole map and one for a focused region, such as a flat overview
   * that swings to look from the east as you zoom in.
   */
  perspective?: ChoroplethPerspective;
  /**
   * The ISO 3166-1 alpha-2 code of a region, which gives it a name in the language of the page. By
   * default the `iso_a2` property, or a three-digit numeric `id`.
   */
  getFeatureCode?: (feature: ChoroplethFeatureData) => string | undefined;
  /** The language of names and numbers. That of the page by default. */
  locale?: string;
  /** The reading direction. Read from the page by default. */
  dir?: DirProp;
  className?: string;
  /** The layers and parts of the map. */
  children: React.ReactNode;
};

const DEFAULT_MARGIN: Margin = { top: 0, end: 0, bottom: 0, start: 0 };

const DEFAULT_INITIAL_ZOOM: TransformMatrix = {
  scaleX: 1,
  scaleY: 1,
  translateX: 0,
  translateY: 0,
  skewX: 0,
  skewY: 0,
};

// --- Layers ----------------------------------------------------------------------------------------

const SVG_COMPONENT_TYPES = new Set<unknown>([
  ChoroplethFeature,
  ChoroplethGraticule,
  ChoroplethDotGrid,
  ChoroplethMarker,
]);

/** Layers behind the map, which do not zoom or tilt. */
const BACKDROP_COMPONENT_TYPES = new Set<unknown>([ChoroplethBackground]);

/** Elements drawn over the map; every other element of its own is taken to be SVG. */
const HTML_ELEMENTS = new Set(["div", "span", "button", "p", "a"]);

function flatten(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((child) =>
    React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment
      ? flatten(child.props.children)
      : [child],
  );
}

/**
 * Sorts the children into the pattern behind the map, the SVG layers that move with it, and what
 * lies over it. The tooltip is HTML, so it is drawn over the map.
 */
function separateChildren(children: React.ReactNode) {
  const backdrop: React.ReactNode[] = [];
  const svg: React.ReactNode[] = [];
  const overlay: React.ReactNode[] = [];
  for (const child of flatten(children)) {
    if (!React.isValidElement(child)) svg.push(child);
    else if (BACKDROP_COMPONENT_TYPES.has(child.type)) backdrop.push(child);
    else if (SVG_COMPONENT_TYPES.has(child.type)) svg.push(child);
    else if (typeof child.type === "string" && !HTML_ELEMENTS.has(child.type)) svg.push(child);
    else overlay.push(child);
  }
  return { backdrop, svg, overlay };
}

/** The fade of the map into the chart edges, in the space of the SVG, which never tilts. */
function ViewportFadeMask({
  id,
  width,
  height,
  edgeFade,
  active,
}: {
  id: string;
  width: number;
  height: number;
  edgeFade: number;
  active: boolean;
}) {
  // `stop-opacity` is a CSS property, so the fade eases in as the camera moves.
  const stops = viewportFadeStops(edgeFade, active).map((stop) => (
    <stop
      key={stop.offset}
      offset={stop.offset}
      stopColor="white"
      style={{
        stopOpacity: stop.opacity,
        transition: "stop-opacity var(--ok-dur-slow) var(--ok-ease-out)",
      }}
    />
  ));
  return (
    <defs>
      <linearGradient id={`${id}-h`} x1="0" x2="1" y1="0" y2="0">
        {stops}
      </linearGradient>
      <linearGradient id={`${id}-v`} x1="0" x2="0" y1="0" y2="1">
        {stops}
      </linearGradient>
      <mask height={height} id={`${id}-hm`} maskUnits="userSpaceOnUse" width={width} x={0} y={0}>
        <rect fill={`url(#${id}-h)`} height={height} width={width} />
      </mask>
      <mask height={height} id={id} maskUnits="userSpaceOnUse" width={width} x={0} y={0}>
        <g mask={`url(#${id}-hm)`}>
          <rect fill={`url(#${id}-v)`} height={height} width={width} />
        </g>
      </mask>
    </defs>
  );
}

const ChoroplethSvg = React.memo(function ChoroplethSvg({
  height,
  width,
  layers,
  zoom,
  camera,
  outline,
  onLeave,
}: {
  height: number;
  width: number;
  layers: React.ReactNode[];
  zoom?: ZoomInstance<SVGSVGElement>;
  camera: ChoroplethCameraController;
  /** The path of the region the keyboard is on. */
  outline: string | null;
  onLeave: () => void;
}) {
  const { api, svgRef, cameraRef, edgeFade, edgeFadeActive } = camera;
  const fadeId = `choropleth-edge-fade-${React.useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const attach = zoom?.attach;

  const setSvgRef = React.useCallback(
    (node: SVGSVGElement | null) => {
      svgRef.current = node;
      attach?.(node);
    },
    [svgRef, attach],
  );

  // Clicking the empty map, not a region or a marker, flies back out.
  const handleClick = React.useCallback(
    (event: React.MouseEvent<SVGSVGElement>) => {
      if (
        api.enabled &&
        api.focusedKey !== null &&
        event.target === event.currentTarget &&
        !api.wasDrag()
      ) {
        api.reset();
      }
    },
    [api],
  );

  let cursor: string | undefined;
  if (zoom) cursor = zoom.isDragging ? "grabbing" : "grab";

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      height={height}
      onClick={handleClick}
      onMouseLeave={onLeave}
      ref={setSvgRef}
      style={{
        // It draws past its own box, or the tilted plane would show the edge of the svg as a slanted
        // cut. The wrapper, which never tilts, clips instead.
        contain: "layout style",
        overflow: "visible",
        cursor,
        touchAction: zoom ? "none" : "manipulation",
        // Geography is not mirrored, and text in it is placed by hand.
        direction: "ltr",
      }}
      width={width}
    >
      {edgeFade > 0 ? (
        <ViewportFadeMask
          active={edgeFadeActive}
          edgeFade={edgeFade}
          height={height}
          id={fadeId}
          width={width}
        />
      ) : null}
      {/* The mask is outside the camera, so it stays on the edges of the chart. */}
      <g mask={edgeFade > 0 ? `url(#${fadeId})` : undefined}>
        <g ref={cameraRef}>
          <g
            style={{
              transition: zoom?.isDragging
                ? "none"
                : "transform var(--ok-dur-popover) var(--ok-ease-out)",
            }}
            transform={zoom ? zoom.toString() : undefined}
          >
            {layers}
            {outline ? (
              <path
                d={outline}
                data-slot="choropleth-chart-keyboard-outline"
                fill="none"
                pointerEvents="none"
                stroke="var(--foreground)"
                strokeLinejoin="round"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
          </g>
        </g>
      </g>
    </svg>
  );
});

// --- Data table ------------------------------------------------------------------------------------

type TableRow = { key: string; name: string; value: number | undefined };

const DataTable = React.memo(function DataTable({
  rows,
  markers,
  valueLabel,
  formatValue,
  locale,
}: {
  rows: TableRow[] | null;
  markers: readonly ChoroplethMarkerEntry[];
  /** Null when the chart has no values. */
  valueLabel: string | null;
  formatValue: (value: number) => string;
  locale: string;
}) {
  const messages = useMessages();
  const coordinate = new Intl.NumberFormat(`${locale}-u-nu-latn`, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (!rows) return null;
  return (
    // A table ignores a one pixel box, so the box around it is the one hidden.
    <div className="sr-only" data-slot="choropleth-chart-table">
      <table>
        <caption>{messages.chartDataTableCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{messages.choroplethChartRegionColumn}</th>
            {valueLabel === null ? null : <th scope="col">{valueLabel}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row">{row.name}</th>
              {valueLabel === null ? null : (
                <td>{row.value === undefined ? "" : formatValue(row.value)}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {markers.length > 0 ? (
        <table>
          <caption>{messages.choroplethChartMarkerColumn}</caption>
          <thead>
            <tr>
              <th scope="col">{messages.choroplethChartRegionColumn}</th>
              <th scope="col">{messages.choroplethChartLocation}</th>
            </tr>
          </thead>
          <tbody>
            {markers.map(({ label, coordinates: [lon, lat] }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td dir="ltr">{`${coordinate.format(lat)}°, ${coordinate.format(lon)}°`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
});

// --- Map -------------------------------------------------------------------------------------------

type CameraOptions = {
  clickToZoom: boolean;
  focusMaxZoom: number;
  zoomTransition?: ChoroplethZoomTransition;
  perspective?: ChoroplethPerspective;
};

type MapProps = {
  data: ChoroplethCollection;
  width: number;
  height: number;
  margin: Margin;
  mercator: ChoroplethMercator;
  featurePaths: readonly (string | null)[];
  names: readonly string[];
  animationDuration: number;
  enterTransition?: Transition;
  revealEpoch: number;
  isLoaded: boolean;
  reduceMotion: boolean;
  dir: Direction;
  locale: string;
  label?: string;
  labelledby?: string;
  describedby: string;
  zoom?: ZoomInstance<SVGSVGElement>;
  zoomMin: number;
  zoomMax: number;
  cameraOptions: CameraOptions;
  children: React.ReactNode;
};

const ARROWS: Partial<Record<string, ChoroplethStep>> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

/** One press of plus or minus, as the buttons zoom. */
const KEY_ZOOM: Partial<Record<string, number>> = { "+": 1.2, "=": 1.2, "-": 0.8, _: 0.8 };

const NO_MOTION: Transition = { duration: 0 };

function ChoroplethMap({
  data,
  width,
  height,
  margin,
  mercator,
  featurePaths,
  names,
  animationDuration,
  enterTransition,
  revealEpoch,
  isLoaded,
  reduceMotion,
  dir,
  locale,
  label,
  labelledby,
  describedby,
  zoom,
  zoomMin,
  zoomMax,
  cameraOptions,
  children,
}: MapProps) {
  const messages = useMessages();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const camera = useChoroplethCameraController({
    ...cameraOptions,
    width,
    height,
    mercator,
    features: data.features,
    onBeforeFocus: zoom?.reset,
    reduceMotion,
  });
  const { api } = camera;

  // --- What the parts register ----------------------------------------------

  const [accessors, setAccessors] = React.useState<ChoroplethAccessors | null>(null);
  const [markerMap, setMarkerMap] = React.useState<ReadonlyMap<string, ChoroplethMarkerEntry>>(
    () => new Map(),
  );
  const registry = React.useMemo<ChoroplethRegistry>(
    () => ({
      registerAccessors(next) {
        setAccessors(next);
        return () => setAccessors((current) => (current === next ? null : current));
      },
      registerMarker(id, marker) {
        setMarkerMap((current) => new Map(current).set(id, marker));
        return () =>
          setMarkerMap((current) => {
            const next = new Map(current);
            next.delete(id);
            return next;
          });
      },
    }),
    [],
  );
  const markers = React.useMemo(() => [...markerMap.values()], [markerMap]);

  const features = data.features;
  const format = React.useMemo(
    () => accessors?.formatValue ?? createFormatters(locale).number,
    [accessors, locale],
  );
  const nameOf = React.useCallback(
    (index: number) => {
      const feature = features[index];
      return (feature && accessors?.getFeatureName?.(feature, index)) || (names[index] ?? "");
    },
    [accessors, features, names],
  );
  const valueOf = React.useCallback(
    (index: number) => {
      const feature = features[index];
      return feature ? accessors?.getFeatureValue?.(feature, index) : undefined;
    },
    [accessors, features],
  );
  const hasValues = Boolean(accessors?.getFeatureValue);
  const valueLabel = accessors?.valueLabel ?? messages.choroplethChartValue;

  // --- Pointer and keyboard -------------------------------------------------

  const [pointerIndex, setPointerIndex] = React.useState<number | null>(null);
  const [pointerData, setPointerData] = React.useState<ChoroplethTooltipData | null>(null);
  const [pointerMarker, setPointerMarker] = React.useState<ChoroplethMarkerEntry | null>(null);
  /** Where the keyboard is. It leads until the pointer moves. */
  const [keyboardKey, setKeyboardKey] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const clearPointer = React.useCallback(() => {
    setPointerIndex(null);
    setPointerData(null);
    setPointerMarker(null);
  }, []);

  // Every region and marker the keyboard can reach, at its place in the flat, unzoomed map.
  const targets = React.useMemo<ChoroplethTarget[]>(() => {
    const list: ChoroplethTarget[] = [];
    for (const [index, feature] of features.entries()) {
      const anchor = featurePaths[index] ? featureAnchor(mercator, feature) : null;
      if (anchor) {
        list.push({ key: `feature:${index}`, x: anchor[0], y: anchor[1], name: nameOf(index) });
      }
    }
    for (const marker of markers) {
      const point = projectCoordinates(mercator, marker.coordinates);
      if (point) {
        list.push({ key: `point:${marker.label}`, x: point[0], y: point[1], name: marker.label });
      }
    }
    return list;
  }, [features, featurePaths, markers, mercator, nameOf]);

  const keyboard = keyboardKey
    ? (targets.find((target) => target.key === keyboardKey) ?? null)
    : null;
  const keyboardIndex = keyboard?.key.startsWith("feature:")
    ? Number(keyboard.key.slice("feature:".length))
    : null;

  // Where the target is on screen: through the drag zoom, then the camera it is flying to.
  let keyboardTarget: { key: string; x: number; y: number } | null = null;
  if (keyboard) {
    const matrix = zoom?.transformMatrix;
    const point = matrix ? applyMatrixToPoint(matrix, keyboard) : keyboard;
    const view = camera.targetRef.current;
    const x = width / 2 + view.k * (point.x - view.cx);
    const y = height / 2 + view.k * (point.y - view.cy);
    keyboardTarget = {
      key: keyboard.key,
      x: Math.max(8, Math.min(width - 8, x)),
      y: Math.max(8, Math.min(height - 8, y)),
    };
  }

  const keyboardFeature = keyboardIndex === null ? undefined : features[keyboardIndex];
  const keyboardMarker = keyboard?.key.startsWith("point:")
    ? (markers.find((marker) => `point:${marker.label}` === keyboard.key) ?? null)
    : null;

  const interaction: ChoroplethInteractionContextValue = {
    hoveredFeatureIndex: keyboard ? keyboardIndex : pointerIndex,
    setHoveredFeatureIndex: setPointerIndex,
    tooltipData: keyboard
      ? keyboardFeature && keyboardTarget
        ? {
            featureIndex: keyboardIndex as number,
            x: keyboardTarget.x,
            y: keyboardTarget.y,
            feature: keyboardFeature,
          }
        : null
      : pointerData,
    setTooltipData: setPointerData,
    markerTooltip: keyboard ? keyboardMarker : pointerMarker,
    setMarkerTooltip: setPointerMarker,
    keyboardTarget,
  };

  const announce = (target: ChoroplethTarget) => {
    if (!target.key.startsWith("feature:")) {
      setAnnouncement(target.name);
      return;
    }
    const value = valueOf(Number(target.key.slice("feature:".length)));
    setAnnouncement(
      value === undefined ? target.name : `${target.name}, ${valueLabel}: ${format(value)}`,
    );
  };

  const focusTarget = (target: ChoroplethTarget) => {
    if (target.key.startsWith("feature:")) {
      api.focusFeature(Number(target.key.slice("feature:".length)));
      return;
    }
    const marker = markers.find((entry) => `point:${entry.label}` === target.key);
    if (marker) api.focusPoint(marker.coordinates, marker.label);
  };

  const goTo = (target: ChoroplethTarget) => {
    clearPointer();
    setKeyboardKey(target.key);
    // While the camera is on a region, it travels with the keyboard.
    if (api.focusedKey !== null && api.focusedKey !== target.key) focusTarget(target);
    announce(target);
  };

  const zoomLevel = React.useCallback(
    (level: number) =>
      setAnnouncement(messages.choroplethChartZoomLevel(createFormatters(locale).percent(level))),
    [locale, messages],
  );
  // A step past a limit is refused by the map, so the level said is the one it stays at.
  const stepZoom = React.useCallback(
    (factor: number) => {
      if (!zoom) return;
      const current = zoom.transformMatrix.scaleX;
      const next = current * factor;
      zoom.scale({ scaleX: factor, scaleY: factor });
      zoomLevel(next >= zoomMin && next <= zoomMax ? next : current);
    },
    [zoom, zoomLevel, zoomMax, zoomMin],
  );
  const resetZoom = React.useCallback(() => {
    if (!zoom) return;
    zoom.reset();
    zoomLevel(1);
  }, [zoom, zoomLevel]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    // Buttons on the map keep their own keys.
    if (event.target !== event.currentTarget) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const arrow = ARROWS[event.key];
    if (arrow || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      if (targets.length === 0) return;
      if (arrow) {
        const next = keyboard
          ? (stepChoroplethTarget(targets, keyboard.key, arrow) ?? keyboard)
          : targets.reduce((best, target) =>
              Math.hypot(target.x - width / 2, target.y - height / 2) <
              Math.hypot(best.x - width / 2, best.y - height / 2)
                ? target
                : best,
            );
        goTo(next);
        return;
      }
      const collator = new Intl.Collator(locale);
      const sorted = [...targets].sort((a, b) => collator.compare(a.name, b.name));
      const next = event.key === "Home" ? sorted[0] : sorted.at(-1);
      if (next) goTo(next);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      if (!(api.enabled && keyboard)) return;
      event.preventDefault();
      const zoomingOut = api.focusedKey === keyboard.key;
      focusTarget(keyboard);
      setAnnouncement(
        zoomingOut
          ? messages.choroplethChartOverview
          : messages.choroplethChartFocused(keyboard.name),
      );
      return;
    }
    if (event.key === "Escape") {
      if (api.focusedKey !== null) {
        api.reset();
        setAnnouncement(messages.choroplethChartOverview);
      } else if (keyboard) {
        setKeyboardKey(null);
        clearPointer();
        setAnnouncement("");
      } else {
        return;
      }
      // Escape is spent here, not on a dialog round the chart.
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (!zoom) return;
    const factor = KEY_ZOOM[event.key];
    if (factor !== undefined) {
      event.preventDefault();
      stepZoom(factor);
    } else if (event.key === "0") {
      event.preventDefault();
      resetZoom();
    }
  };

  // Escape flies back from anywhere on the page while the camera is on a region.
  React.useEffect(() => {
    if (!(api.enabled && api.focusedKey !== null)) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) api.reset();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [api]);

  // --- Parts ----------------------------------------------------------------

  const { backdrop, svg, overlay } = React.useMemo(() => separateChildren(children), [children]);

  const pathGenerator = React.useCallback(
    (feature: ChoroplethFeatureData) => mercator.path(feature) ?? undefined,
    [mercator],
  );
  const rawPathGenerator = React.useCallback((geo: GeoJSON) => mercator.path(geo), [mercator]);
  const projectPoint = React.useCallback(
    (coordinates: [number, number]) => projectCoordinates(mercator, coordinates),
    [mercator],
  );

  const rtl = dir === "rtl";
  const innerWidth = width - margin.start - margin.end;
  const innerHeight = height - margin.top - margin.bottom;
  const transition = reduceMotion ? NO_MOTION : enterTransition;

  const stable = React.useMemo(
    () => ({
      features,
      featureCollection: data,
      featurePaths,
      pathGenerator,
      rawPathGenerator,
      projectPoint,
      width,
      height,
      innerWidth,
      innerHeight,
      margin,
      containerRef,
      isLoaded,
      animationDuration,
      enterTransition: transition,
      revealEpoch,
      dir,
      rtl,
      locale,
      featureName: (index: number) => names[index] ?? "",
    }),
    [
      animationDuration,
      data,
      dir,
      featurePaths,
      features,
      height,
      innerHeight,
      innerWidth,
      isLoaded,
      locale,
      margin,
      names,
      pathGenerator,
      projectPoint,
      rawPathGenerator,
      revealEpoch,
      rtl,
      transition,
      width,
    ],
  );

  const zoomValue = React.useMemo(
    () => ({ zoom: zoom ?? null, stepZoom, resetZoom }),
    [resetZoom, stepZoom, zoom],
  );

  // Listed by value, highest first, when the map has values, and by name when it has not.
  const rows = React.useMemo(() => {
    const collator = new Intl.Collator(locale);
    return features
      .map((_, index) => ({
        key: `feature:${index}`,
        name: nameOf(index),
        value: valueOf(index),
      }))
      .sort(
        (a, b) =>
          (b.value ?? Number.NEGATIVE_INFINITY) - (a.value ?? Number.NEGATIVE_INFINITY) ||
          collator.compare(a.name, b.name),
      );
  }, [features, locale, nameOf, valueOf]);

  return (
    <ChoroplethRegistryContext.Provider value={registry}>
      <ChoroplethZoomContext.Provider value={zoomValue}>
        <ChoroplethCameraContext.Provider value={api}>
          <ChoroplethStableProvider value={stable}>
            <ChoroplethInteractionContext.Provider value={interaction}>
              <div
                aria-describedby={describedby}
                aria-label={label}
                aria-labelledby={labelledby}
                aria-roledescription={messages.choroplethChartRoleDescription}
                className="ok-focus-ring relative h-full w-full rounded-(--ok-radius-control) outline-transparent select-none"
                data-slot="choropleth-chart-plot"
                onBlur={(event) => {
                  if (event.currentTarget.contains(event.relatedTarget)) return;
                  setKeyboardKey(null);
                }}
                onKeyDown={onKeyDown}
                onPointerDown={camera.onPointerDown}
                onPointerLeave={camera.onPointerLeave}
                onPointerMove={(event) => {
                  camera.onPointerMove(event);
                  // A real move of the pointer takes over from the keyboard.
                  if (keyboardKey !== null) setKeyboardKey(null);
                }}
                ref={containerRef}
                role="group"
                tabIndex={0}
              >
                {backdrop.length > 0 ? (
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    focusable="false"
                    height={height}
                    width={width}
                  >
                    {backdrop}
                  </svg>
                ) : null}
                {/* The clip box is never transformed, so the chart frame cuts the map. */}
                <div
                  className="relative h-full w-full"
                  // Inline, so a wrapper that forces `overflow: visible` on what it holds cannot undo
                  // the clip. Paint containment clips composited layers too.
                  style={{
                    contain: "paint",
                    overflow: "hidden",
                    perspective: camera.hasPerspective ? `${camera.depth}px` : undefined,
                  }}
                >
                  <div
                    className="h-full w-full"
                    ref={camera.planeRef}
                    style={{
                      transformOrigin: "50% 60%",
                      // A tilt that changes on every frame otherwise makes Chrome drop to a
                      // low-resolution raster until the motion settles.
                      willChange: camera.hasPerspective ? "transform" : undefined,
                    }}
                  >
                    <ChoroplethSvg
                      camera={camera}
                      height={height}
                      layers={svg}
                      onLeave={clearPointer}
                      outline={
                        keyboardIndex === null ? null : (featurePaths[keyboardIndex] ?? null)
                      }
                      width={width}
                      zoom={zoom}
                    />
                  </div>
                </div>
                {overlay}
              </div>
              <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
                {announcement}
              </div>
              <DataTable
                formatValue={format}
                locale={locale}
                markers={markers}
                rows={rows}
                valueLabel={hasValues ? valueLabel : null}
              />
            </ChoroplethInteractionContext.Provider>
          </ChoroplethStableProvider>
        </ChoroplethCameraContext.Provider>
      </ChoroplethZoomContext.Provider>
    </ChoroplethRegistryContext.Provider>
  );
}

// --- Zoom ------------------------------------------------------------------------------------------

/** Owns the zoom and pan state of a chart that has them. */
function ChoroplethZoom({
  width,
  height,
  initialTransformMatrix,
  scaleMin,
  scaleMax,
  children,
}: {
  width: number;
  height: number;
  initialTransformMatrix: TransformMatrix;
  scaleMin: number;
  scaleMax: number;
  children: (zoom: ZoomInstance<SVGSVGElement>) => React.ReactNode;
}) {
  const zoom = useChoroplethZoomState<SVGSVGElement>({
    width,
    height,
    initialTransformMatrix,
    scaleXMin: scaleMin,
    scaleXMax: scaleMax,
    scaleYMin: scaleMin,
    scaleYMax: scaleMax,
    wheelDelta: choroplethWheelDelta,
  });
  return children(zoom);
}

// --- Chart -----------------------------------------------------------------------------------------

function ChoroplethChart({
  data,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  margin: marginProp,
  animationDuration = 800,
  enterTransition,
  revealSignature = "",
  aspectRatio = "16 / 9",
  scale: scaleProp,
  center: centerProp,
  translate,
  zoomEnabled = false,
  zoomMin = 0.5,
  zoomMax = 4,
  initialZoom = DEFAULT_INITIAL_ZOOM,
  clickToZoom = false,
  focusMaxZoom = 6,
  zoomTransition,
  perspective,
  getFeatureCode = isoRegionCode,
  locale: localeProp,
  dir: dirProp = "auto",
  className,
  children,
}: ChoroplethChartProps) {
  const messages = useMessages();
  const language = useLocale();
  const locale = localeProp ?? language;
  const reduceMotion = usePrefersReducedMotion();
  const id = React.useId();

  const rootRef = React.useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(rootRef, 10);

  const [autoDir, setAutoDir] = React.useState<Direction>("ltr");
  useIsomorphicLayoutEffect(() => {
    if (dirProp !== "auto" || !rootRef.current) return;
    setAutoDir(getComputedStyle(rootRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir: Direction = dirProp === "auto" ? autoDir : dirProp;

  React.useEffect(() => {
    if (!ariaLabel && !ariaLabelledby) warnOnce("choroplethChartNeedsName");
  }, [ariaLabel, ariaLabelledby]);

  // The same object while the values are the same, so a re-render does not redraw the map.
  const top = marginProp?.top ?? DEFAULT_MARGIN.top;
  const end = marginProp?.end ?? DEFAULT_MARGIN.end;
  const bottom = marginProp?.bottom ?? DEFAULT_MARGIN.bottom;
  const start = marginProp?.start ?? DEFAULT_MARGIN.start;
  const margin = React.useMemo(() => ({ top, end, bottom, start }), [top, end, bottom, start]);

  // Keyed on values, so inline literals do not restart the camera.
  const zoomKey = zoomTransition ? JSON.stringify(zoomTransition) : "";
  const perspectiveKey = perspective ? JSON.stringify(perspective) : "";
  const cameraOptions = React.useMemo<CameraOptions>(
    () => ({
      clickToZoom,
      focusMaxZoom,
      zoomTransition: zoomKey ? (JSON.parse(zoomKey) as ChoroplethZoomTransition) : undefined,
      perspective: perspectiveKey
        ? (JSON.parse(perspectiveKey) as ChoroplethPerspective)
        : undefined,
    }),
    [clickToZoom, focusMaxZoom, zoomKey, perspectiveKey],
  );

  // --- Projection -----------------------------------------------------------

  // The map is not mirrored, so the margins are turned into physical sides.
  const left = dir === "rtl" ? margin.end : margin.start;
  const innerWidth = width - margin.start - margin.end;
  const innerHeight = height - margin.top - margin.bottom;
  const sized = width >= 10 && height >= 10;
  // With no framing of its own the map is shown whole, fitted to the plot. A `scale`, `center` or
  // `translate` frames it by hand, and what is left out keeps its value for that framing.
  const framed = scaleProp !== undefined || centerProp !== undefined || translate !== undefined;
  const fitted = React.useMemo(
    () =>
      framed || !sized || data.features.length === 0
        ? null
        : fitChoroplethMercator(data.features, [
            [left, margin.top],
            [left + innerWidth, margin.top + innerHeight],
          ]),
    [framed, sized, data.features, left, margin.top, innerWidth, innerHeight],
  );
  const scale = fitted?.scale ?? scaleProp ?? (innerWidth / 630) * 100;
  const translateX = fitted?.translate[0] ?? translate?.[0] ?? innerWidth / 2 + left;
  const translateY = fitted?.translate[1] ?? translate?.[1] ?? innerHeight / 2 + margin.top + 50;
  const [centerX, centerY] = centerProp ?? (fitted ? [0, 0] : [0, 20]);

  const mercator = React.useMemo(
    () =>
      createChoroplethMercator({
        scale,
        translate: [translateX, translateY],
        center: [centerX, centerY],
      }),
    [scale, translateX, translateY, centerX, centerY],
  );
  const featurePaths = React.useMemo(
    () => (sized ? projectFeaturePaths(mercator, data.features) : []),
    [sized, mercator, data.features],
  );

  // A region is named in the language of the page when its country code is known. A server and a
  // browser spell some countries differently, which no page sees: the map and its table are drawn
  // once the chart is measured, so no name is in the markup of the server.
  const names = React.useMemo(() => {
    const regionName = createRegionNames(locale, messages.choroplethChartRegionNames);
    const number = createFormatters(locale).number;
    return data.features.map((feature, index) => {
      const code = getFeatureCode(feature);
      return (
        (code ? regionName(code) : undefined) ??
        feature.properties?.name ??
        messages.choroplethChartFeature(number(index + 1))
      );
    });
  }, [data.features, getFeatureCode, locale, messages]);

  // --- Reveal ---------------------------------------------------------------

  const [loaded, setLoaded] = React.useState(false);
  const [revealEpoch, setRevealEpoch] = React.useState(1);
  const [revealKey, setRevealKey] = React.useState({ animationDuration, revealSignature });
  if (
    revealKey.animationDuration !== animationDuration ||
    revealKey.revealSignature !== revealSignature
  ) {
    // A replay is one render, not a commit followed by another.
    setRevealKey({ animationDuration, revealSignature });
    setRevealEpoch((epoch) => epoch + 1);
    setLoaded(false);
  }
  React.useEffect(() => {
    if (!sized) return;
    const timeout = setTimeout(() => setLoaded(true), animationDuration);
    return () => clearTimeout(timeout);
  }, [animationDuration, revealEpoch, sized]);

  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;
  const count = data.features.length;

  const map = (zoom?: ZoomInstance<SVGSVGElement>) => (
    <ChoroplethMap
      animationDuration={animationDuration}
      cameraOptions={cameraOptions}
      data={data}
      describedby={`${summaryId} ${hintId}`}
      dir={dir}
      enterTransition={enterTransition}
      featurePaths={featurePaths}
      height={height}
      isLoaded={loaded || reduceMotion}
      label={ariaLabel}
      labelledby={ariaLabelledby}
      locale={locale}
      margin={margin}
      mercator={mercator}
      names={names}
      reduceMotion={reduceMotion}
      revealEpoch={revealEpoch}
      width={width}
      zoom={zoom}
      zoomMax={zoomMax}
      zoomMin={zoomMin}
    >
      {children}
    </ChoroplethMap>
  );

  let content: React.ReactNode = null;
  if (sized) {
    content = zoomEnabled ? (
      <ChoroplethZoom
        height={height}
        initialTransformMatrix={initialZoom}
        scaleMax={zoomMax}
        scaleMin={zoomMin}
        width={width}
      >
        {map}
      </ChoroplethZoom>
    ) : (
      map()
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          className={cn("ok-text relative w-full min-w-0 text-foreground", className)}
          data-slot="choropleth-chart"
          dir={dirProp === "auto" ? undefined : dirProp}
          style={{ aspectRatio }}
        >
          <div className="absolute inset-0" ref={rootRef}>
            {content}
          </div>
          <p className="sr-only" id={summaryId} suppressHydrationWarning>
            {messages.choroplethChartSummary(count, createFormatters(locale).number(count))}
          </p>
          <p className="sr-only" id={hintId}>
            {[
              messages.choroplethChartHint,
              zoomEnabled ? messages.choroplethChartZoomHint : null,
              clickToZoom ? messages.choroplethChartFocusHint : null,
            ]
              .filter(Boolean)
              .join(" ")}
          </p>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}

ChoroplethChart.displayName = "ChoroplethChart";

export {
  ChoroplethBackground,
  ChoroplethChart,
  ChoroplethDotGrid,
  ChoroplethFeature,
  ChoroplethFeature as ChoroplethFeatureComponent,
  ChoroplethGraticule,
  ChoroplethMarker,
  ChoroplethTooltip,
  ChoroplethTooltipContent,
  ChoroplethZoomControls,
  choroplethCssVars,
  defaultChoroplethColors,
  useChoropleth,
  useChoroplethCamera,
  useChoroplethZoom,
};
export type { ChoroplethChartProps, ChoroplethCollection };
export type { ChoroplethFeatureData, ChoroplethFeatureProperties };
export type { ChoroplethPerspective, ChoroplethZoomTransition };
export type { ChoroplethMarkerProps } from "@/components/okui/choropleth-chart-marker";
export type { ChoroplethDotGridProps } from "@/components/okui/choropleth-chart-dot-grid";
export type { ChoroplethFeatureProps } from "@/components/okui/choropleth-chart-feature";
export type {
  ChoroplethBackgroundProps,
  ChoroplethGraticuleProps,
} from "@/components/okui/choropleth-chart-layers";
export type { ChoroplethTooltipProps } from "@/components/okui/choropleth-chart-tooltip";
