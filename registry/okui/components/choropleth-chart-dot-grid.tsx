// SPDX-License-Identifier: Apache-2.0
"use client";

// The map of a Choropleth chart as one dot lattice instead of filled regions. Each dot belongs to the
// region its centre lands on and is drawn whole, so coastlines and borders never cut a dot.

import { domAnimation, LazyMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { CHOROPLETH_CAMERA_SCALE_VAR } from "@/components/okui/choropleth-chart-camera";
import {
  useChoroplethCamera,
  useChoroplethInteraction,
  useChoroplethStable,
} from "@/components/okui/choropleth-chart-context";
import {
  buildChoroplethLattice,
  type ChoroplethDotLattice,
  type ChoroplethFeature,
  defaultChoroplethColors,
  dotFadeStops,
  dotPath,
} from "@/lib/okui/choropleth-chart-core";
import { useMountProgress } from "@/lib/okui/polar-core";

type ChoroplethDotGridProps = {
  /** Distance between dot centres in px. Default: 7 */
  gap?: number;
  /** Dot diameter as a fraction of `gap` (0 to 1). Default: 0.7 */
  dotSize?: number;
  /**
   * Dot diameter (fraction of `gap`) at the camera's max zoom: dots grow toward it as you zoom in, on
   * top of the zoom itself. Default: 0.9
   */
  zoomDotSize?: number;
  /** Fades the ocean dots out while the camera is focused on a region. Default: true */
  hideOceanOnFocus?: boolean;
  /** `hex` offsets every other row; `square` is a plain grid. Default: "hex" */
  lattice?: ChoroplethDotLattice;
  /** Draws the grid over oceans too, so the whole map is one dot field. Default: true */
  showOcean?: boolean;
  /** Ocean dot color. Default: `var(--chart-scale-01)` */
  oceanColor?: string;
  /** Ocean dot opacity. Default: 0.55 */
  oceanOpacity?: number;
  /** Ocean dot size relative to land dots. Default: 0.55 */
  oceanDotScale?: number;
  /**
   * Fades the grid out toward the map's edges, as % of width/height per side. `0` keeps hard edges.
   * Default: 12
   */
  edgeFade?: number;
  /** One dot color (overrides `getFeatureColor`). */
  fill?: string;
  /** A dot color for each region. */
  getFeatureColor?: (feature: ChoroplethFeature, index: number) => string;
  /** Opacity of other regions while one is hovered. Default: 0.4 */
  fadedOpacity?: number;
};

const ChoroplethDotGrid = React.memo(function ChoroplethDotGrid({
  gap = 7,
  dotSize = 0.7,
  zoomDotSize = 0.9,
  hideOceanOnFocus = true,
  lattice = "hex",
  showOcean = true,
  oceanColor = "var(--chart-scale-01)",
  oceanOpacity = 0.55,
  oceanDotScale = 0.55,
  edgeFade = 12,
  fill,
  getFeatureColor,
  fadedOpacity = 0.4,
}: ChoroplethDotGridProps) {
  const { features, featurePaths, width, height, enterTransition, revealEpoch } =
    useChoroplethStable();
  const { hoveredFeatureIndex, setHoveredFeatureIndex, setTooltipData } =
    useChoroplethInteraction();
  const camera = useChoroplethCamera();
  const uid = React.useId().replace(/[^a-zA-Z0-9-]/g, "");

  const dots = React.useMemo(
    () => buildChoroplethLattice(featurePaths, width, height, gap, lattice),
    [featurePaths, width, height, gap, lattice],
  );

  const layers = React.useMemo(() => {
    const byFeature = new Map<number, string[]>();
    const ocean: string[] = [];
    for (const { x, y, feature } of dots) {
      if (feature < 0) {
        ocean.push(dotPath(x, y));
        continue;
      }
      const list = byFeature.get(feature);
      if (list) list.push(dotPath(x, y));
      else byFeature.set(feature, [dotPath(x, y)]);
    }
    const regions = [...byFeature.entries()].map(([index, parts]) => {
      const feature = features[index];
      let color = fill;
      if (!color && feature && getFeatureColor) color = getFeatureColor(feature, index);
      color ??= defaultChoroplethColors[index % defaultChoroplethColors.length] ?? "var(--chart-1)";
      return { index, d: parts.join(""), fill: color };
    });
    return { ocean: ocean.join(""), regions };
  }, [dots, features, fill, getFeatureColor]);

  const clampSize = (size: number) => Math.min(1, Math.max(0.05, size));
  const baseSize = clampSize(dotSize);
  const growth = clampSize(zoomDotSize) - baseSize;
  // 0 at the overview, 1 at the camera's max zoom; follows every frame.
  const zoomProgress = `min(1, max(0, (var(${CHOROPLETH_CAMERA_SCALE_VAR}, 1) - 1) / ${Math.max(0.01, camera.maxZoom - 1)}))`;
  const landStrokeWidth =
    growth === 0
      ? `${gap * baseSize}px`
      : `calc(${gap}px * (${baseSize} + ${growth} * ${zoomProgress}))`;
  const oceanStrokeWidth = `${gap * baseSize * oceanDotScale}px`;
  const oceanHidden = hideOceanOnFocus && camera.focusedKey !== null;

  const enterProgress = useMountProgress(enterTransition, 0, `choropleth-dots-${revealEpoch}`);

  const handleEnter = React.useCallback(
    (index: number, event: React.MouseEvent<SVGPathElement>) => {
      const feature = features[index];
      if (!(feature && camera.isHoverable(`feature:${index}`))) return;
      const target = event.currentTarget as SVGGraphicsElement;
      const box = (target.ownerSVGElement ?? target).getBoundingClientRect();
      setHoveredFeatureIndex(index);
      setTooltipData({
        featureIndex: index,
        x: event.clientX - box.left,
        y: event.clientY - box.top,
        feature,
      });
    },
    [camera, features, setHoveredFeatureIndex, setTooltipData],
  );

  const handleLeave = React.useCallback(() => {
    setHoveredFeatureIndex(null);
    setTooltipData(null);
  }, [setHoveredFeatureIndex, setTooltipData]);

  const focusedIndex = camera.focusedFeatureIndex;
  // Focused region first so a hovered neighbor draws on top of it.
  const lit = layers.regions
    .filter((region) => region.index === hoveredFeatureIndex || region.index === focusedIndex)
    .sort((a) => (a.index === hoveredFeatureIndex ? 1 : -1));
  const dimmed = hoveredFeatureIndex !== null;

  const maskId = `choropleth-dots-fade-${uid}`;
  const inlineGradient = `${maskId}-h`;
  const blockGradient = `${maskId}-v`;
  const inlineMask = `${maskId}-hm`;
  const stops = dotFadeStops(edgeFade).map((stop) => (
    <stop key={stop.offset} offset={stop.offset} stopColor="white" stopOpacity={stop.opacity} />
  ));

  return (
    <g data-slot="choropleth-chart-dot-grid">
      {edgeFade > 0 ? (
        <defs>
          <linearGradient id={inlineGradient} x1="0" x2="1" y1="0" y2="0">
            {stops}
          </linearGradient>
          <linearGradient id={blockGradient} x1="0" x2="0" y1="0" y2="1">
            {stops}
          </linearGradient>
          <mask
            height={height}
            id={inlineMask}
            maskUnits="userSpaceOnUse"
            width={width}
            x={0}
            y={0}
          >
            <rect fill={`url(#${inlineGradient})`} height={height} width={width} />
          </mask>
          <mask height={height} id={maskId} maskUnits="userSpaceOnUse" width={width} x={0} y={0}>
            <g mask={`url(#${inlineMask})`}>
              <rect fill={`url(#${blockGradient})`} height={height} width={width} />
            </g>
          </mask>
        </defs>
      ) : null}
      <LazyMotion features={domAnimation}>
        <m.g
          mask={edgeFade > 0 ? `url(#${maskId})` : undefined}
          pointerEvents="none"
          style={{ opacity: enterProgress }}
        >
          {showOcean && layers.ocean ? (
            <path
              d={layers.ocean}
              fill="none"
              stroke={oceanColor}
              strokeLinecap="round"
              style={{
                opacity: oceanHidden ? 0 : oceanOpacity,
                strokeWidth: oceanStrokeWidth,
                transition: "opacity var(--ok-dur-slow) var(--ok-ease-out)",
              }}
            />
          ) : null}
          <g fill="none" strokeLinecap="round" style={{ strokeWidth: landStrokeWidth }}>
            <g
              opacity={dimmed ? fadedOpacity : 1}
              style={{ transition: "opacity var(--ok-dur-popover) var(--ok-ease-out)" }}
            >
              {layers.regions.map((region) => (
                <path d={region.d} key={region.index} stroke={region.fill} />
              ))}
            </g>
            {dimmed
              ? lit.map((region) => (
                  <path d={region.d} key={`lit-${region.index}`} stroke={region.fill} />
                ))
              : null}
          </g>
        </m.g>
      </LazyMotion>
      {/* Invisible region shapes: hover and click targets for the dots above. */}
      <g fill="transparent">
        {featurePaths.map((d, index) =>
          d ? (
            <path
              className="cursor-pointer"
              d={d}
              data-feature={index}
              key={index}
              onClick={() => {
                if (camera.enabled && !camera.wasDrag()) camera.focusFeature(index);
              }}
              onMouseEnter={(event) => handleEnter(index, event)}
              onMouseLeave={handleLeave}
            />
          ) : null,
        )}
      </g>
    </g>
  );
});

ChoroplethDotGrid.displayName = "ChoroplethDotGrid";

export { ChoroplethDotGrid };
export type { ChoroplethDotGridProps };
