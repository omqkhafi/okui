// SPDX-License-Identifier: Apache-2.0
"use client";

// The filled regions of a Choropleth chart. They fade in once, then dim around the one pointed at.

import { geoCentroid } from "d3-geo";
import { useTransform } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import {
  useChoroplethCamera,
  useChoroplethInteraction,
  useChoroplethStable,
} from "@/components/okui/choropleth-chart-context";
import {
  type ChoroplethFeature as ChoroplethFeatureType,
  defaultChoroplethColors,
} from "@/lib/okui/choropleth-chart-core";
import { useEnterComplete, useMountProgress } from "@/lib/okui/polar-core";

type ChoroplethFeatureProps = {
  /** One color for every region (overrides `getFeatureColor`). */
  fill?: string;
  /** Border color. Default: `var(--background)` */
  stroke?: string;
  /** Border width. Default: 0.5 */
  strokeWidth?: number;
  /** Opacity of the other regions while one is pointed at. Default: 0.4 */
  fadedOpacity?: number;
  /** A color for each region. */
  getFeatureColor?: (feature: ChoroplethFeatureType, index: number) => string;
  /** SVG pattern definitions (`<PatternPreset>`, `<DitherPattern>`) that `getFeaturePattern` names. */
  patterns?: React.ReactNode;
  /** The id of the pattern a region is filled with, instead of a color. */
  getFeaturePattern?: (feature: ChoroplethFeatureType, index: number) => string | null | undefined;
};

type FeatureRecord = {
  index: number;
  path: string;
  fill: string;
  feature: ChoroplethFeatureType;
  centroid: { x: number; y: number } | null;
};

/** How far from the edges a region without a pointer places its tooltip. */
const TOOLTIP_PADDING = 60;

function resolveFeatureFill(
  feature: ChoroplethFeatureType,
  index: number,
  fill: string | undefined,
  getFeatureColor: ChoroplethFeatureProps["getFeatureColor"],
  getFeaturePattern: ChoroplethFeatureProps["getFeaturePattern"],
): string {
  const patternId = getFeaturePattern?.(feature, index);
  if (patternId) return `url(#${patternId})`;
  if (fill) return fill;
  if (getFeatureColor) return getFeatureColor(feature, index);
  return defaultChoroplethColors[index % defaultChoroplethColors.length] ?? "var(--chart-1)";
}

type LayerProps = {
  records: FeatureRecord[];
  stroke: string;
  strokeWidth: number;
  baseOpacity: number;
  dimOpacity: number;
  hoveredIndex: number | null;
  /** The region the camera is focused on, which is never dimmed. */
  focusedIndex: number | null;
  onFeatureEnter: (record: FeatureRecord) => void;
  onFeatureLeave: () => void;
  onFeatureClick: (index: number) => void;
};

function FeaturePath({
  record,
  stroke,
  strokeWidth,
  onFeatureEnter,
  onFeatureLeave,
  onFeatureClick,
  opacity,
  style,
}: Pick<
  LayerProps,
  "stroke" | "strokeWidth" | "onFeatureEnter" | "onFeatureLeave" | "onFeatureClick"
> & { record: FeatureRecord; opacity?: number; style?: React.CSSProperties }) {
  return (
    <path
      className="cursor-pointer"
      d={record.path}
      data-feature={record.index}
      fill={record.fill}
      onClick={() => onFeatureClick(record.index)}
      onMouseEnter={() => onFeatureEnter(record)}
      onMouseLeave={onFeatureLeave}
      opacity={opacity}
      stroke={stroke}
      strokeWidth={strokeWidth}
      style={style}
    />
  );
}

const StaticFeatureLayer = React.memo(function StaticFeatureLayer({
  records,
  baseOpacity,
  dimOpacity,
  hoveredIndex,
  focusedIndex,
  ...path
}: LayerProps) {
  if (hoveredIndex === null) {
    return (
      <g opacity={baseOpacity}>
        {records.map((record) => (
          <FeaturePath key={`base-${record.index}`} record={record} {...path} />
        ))}
      </g>
    );
  }

  const isLit = (index: number) => index === hoveredIndex || index === focusedIndex;
  // The focused region first, so a hovered neighbor draws on top of it.
  const highlighted = records
    .filter((record) => isLit(record.index))
    .sort((a) => (a.index === hoveredIndex ? 1 : -1));

  return (
    <>
      <g
        opacity={dimOpacity}
        style={{ transition: "opacity var(--ok-dur-popover) var(--ok-ease-out)" }}
      >
        {records
          .filter((record) => !isLit(record.index))
          .map((record) => (
            <FeaturePath key={`base-${record.index}`} record={record} {...path} />
          ))}
      </g>
      {highlighted.map((record) => (
        <FeaturePath
          key={`highlight-${record.index}`}
          opacity={1}
          record={record}
          style={{ transition: "opacity var(--ok-dur-popover) var(--ok-ease-out)" }}
          {...path}
        />
      ))}
    </>
  );
});

const EnterFeatureLayer = React.memo(function EnterFeatureLayer({
  revealEpoch,
  ...layer
}: LayerProps & { revealEpoch: number }) {
  const { enterTransition, animationDuration } = useChoroplethStable();
  const mountProgress = useMountProgress(enterTransition, 0, `choropleth-layer-${revealEpoch}`);
  const enterComplete = useEnterComplete(mountProgress);
  const layerOpacity = useTransform(mountProgress, (t) => t * layer.baseOpacity);

  if (enterComplete) return <StaticFeatureLayer {...layer} />;

  return (
    <m.g
      key={`enter-${revealEpoch}`}
      opacity={layerOpacity}
      transition={{ duration: animationDuration / 1000, ease: "easeOut" }}
    >
      {layer.records.map((record) => (
        <FeaturePath
          key={`enter-${record.index}`}
          onFeatureClick={layer.onFeatureClick}
          onFeatureEnter={layer.onFeatureEnter}
          onFeatureLeave={layer.onFeatureLeave}
          record={record}
          stroke={layer.stroke}
          strokeWidth={layer.strokeWidth}
        />
      ))}
    </m.g>
  );
});

const ChoroplethFeature = React.memo(function ChoroplethFeature({
  fill,
  stroke = "var(--background)",
  strokeWidth = 0.5,
  fadedOpacity = 0.4,
  getFeatureColor,
  patterns,
  getFeaturePattern,
}: ChoroplethFeatureProps) {
  const {
    features,
    featurePaths,
    pathGenerator,
    projectPoint,
    isLoaded,
    revealEpoch,
    width,
    height,
  } = useChoroplethStable();
  const { hoveredFeatureIndex, setHoveredFeatureIndex, setTooltipData } =
    useChoroplethInteraction();

  const featureCentroids = React.useMemo(
    () =>
      features.map((feature) => {
        try {
          const centroid = geoCentroid(feature);
          if (centroid.every(Number.isFinite)) {
            const projected = projectPoint(centroid as [number, number]);
            if (projected) {
              return {
                x: Math.max(TOOLTIP_PADDING, Math.min(width - TOOLTIP_PADDING, projected[0])),
                y: Math.max(TOOLTIP_PADDING, Math.min(height - TOOLTIP_PADDING, projected[1])),
              };
            }
          }
        } catch {
          // Some geometries have no centroid.
        }
        return null;
      }),
    [features, projectPoint, width, height],
  );

  const records = React.useMemo(() => {
    const items: FeatureRecord[] = [];
    for (const [index, feature] of features.entries()) {
      const path = featurePaths[index] ?? pathGenerator(feature);
      if (!path) continue;
      items.push({
        index,
        path,
        fill: resolveFeatureFill(feature, index, fill, getFeatureColor, getFeaturePattern),
        feature,
        centroid: featureCentroids[index] ?? null,
      });
    }
    return items;
  }, [
    featureCentroids,
    featurePaths,
    features,
    fill,
    getFeatureColor,
    getFeaturePattern,
    pathGenerator,
  ]);

  const camera = useChoroplethCamera();
  const handleFeatureEnter = React.useCallback(
    (record: FeatureRecord) => {
      if (!camera.isHoverable(`feature:${record.index}`)) return;
      setHoveredFeatureIndex(record.index);
      setTooltipData({
        featureIndex: record.index,
        x: record.centroid?.x ?? width / 2,
        y: record.centroid?.y ?? height / 2,
        feature: record.feature,
      });
    },
    [camera, height, setHoveredFeatureIndex, setTooltipData, width],
  );

  const handleFeatureLeave = React.useCallback(() => {
    setHoveredFeatureIndex(null);
    setTooltipData(null);
  }, [setHoveredFeatureIndex, setTooltipData]);

  const handleFeatureClick = React.useCallback(
    (index: number) => {
      if (camera.enabled && !camera.wasDrag()) camera.focusFeature(index);
    },
    [camera],
  );

  const layer: LayerProps = {
    baseOpacity: 0.85,
    onFeatureClick: handleFeatureClick,
    dimOpacity: fadedOpacity,
    hoveredIndex: hoveredFeatureIndex,
    focusedIndex: camera.focusedFeatureIndex,
    onFeatureEnter: handleFeatureEnter,
    onFeatureLeave: handleFeatureLeave,
    records,
    stroke,
    strokeWidth,
  };

  return (
    <g data-slot="choropleth-chart-features">
      {patterns ? <defs>{patterns}</defs> : null}
      {isLoaded ? (
        <StaticFeatureLayer {...layer} />
      ) : (
        <EnterFeatureLayer {...layer} revealEpoch={revealEpoch} />
      )}
    </g>
  );
});

ChoroplethFeature.displayName = "ChoroplethFeature";

export { ChoroplethFeature };
export type { ChoroplethFeatureProps };
