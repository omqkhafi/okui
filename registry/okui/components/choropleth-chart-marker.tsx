// SPDX-License-Identifier: Apache-2.0
"use client";

// A point on a Choropleth chart at a longitude and latitude. It keeps one size on screen while the
// map zooms, names itself in the tooltip and flies the camera to itself when `clickToZoom` is on.
// The arrow keys of the chart reach it like a region, so it needs no tab stop of its own.

import * as React from "react";

import { CHOROPLETH_CAMERA_SCALE_VAR } from "@/components/okui/choropleth-chart-camera";
import {
  ChoroplethRegistryContext,
  useChoroplethCamera,
  useChoroplethInteraction,
  useChoroplethStable,
  useChoroplethZoom,
} from "@/components/okui/choropleth-chart-context";
import {
  type ChoroplethMarkerShape,
  markerShapePath,
  pulseDelay,
} from "@/lib/okui/choropleth-chart-core";
import { cn } from "@/lib/utils";

type ChoroplethMarkerPulse = "none" | "hover" | "always";

type ChoroplethMarkerProps = {
  /** `[longitude, latitude]` */
  coordinates: [number, number];
  /** Name shown in the tooltip (and beside the marker with `showLabel`). */
  label: string;
  /** Default: "circle" */
  shape?: ChoroplethMarkerShape;
  /** Marker size in px. It stays this size while the map zooms. Default: 9 */
  size?: number;
  /** Default: `var(--foreground)` */
  color?: string;
  /** Outline color; omit for no outline. */
  stroke?: string;
  /** Outline width in px (only with `stroke`). Default: 1.5 */
  strokeWidth?: number;
  /** Ripple ring: off, while hovered or active, or always. Default: "hover" */
  pulse?: ChoroplethMarkerPulse;
  /** Soft outer glow blur in px; `0` turns it off. Default: 0 */
  glow?: number;
  /** Always shows the label beside the marker. Default: false */
  showLabel?: boolean;
  className?: string;
};

const PULSE_CLASS: Record<ChoroplethMarkerPulse, string> = {
  always: "animate-ping",
  hover: "group-hover/marker:animate-ping group-data-active/marker:animate-ping",
  none: "hidden",
};

const ChoroplethMarker = React.memo(function ChoroplethMarker({
  coordinates,
  label,
  shape = "circle",
  size = 9,
  color = "var(--foreground)",
  stroke,
  strokeWidth = 1.5,
  pulse = "hover",
  glow = 0,
  showLabel = false,
  className,
}: ChoroplethMarkerProps) {
  const { projectPoint, rtl } = useChoroplethStable();
  const { setMarkerTooltip, setHoveredFeatureIndex, setTooltipData, keyboardTarget } =
    useChoroplethInteraction();
  const registry = React.useContext(ChoroplethRegistryContext);
  const { zoom } = useChoroplethZoom();
  const camera = useChoroplethCamera();
  const id = React.useId();
  const glowId = `choropleth-marker-glow-${id.replace(/[^a-zA-Z0-9-]/g, "")}`;

  const [lon, lat] = coordinates;
  const point = projectPoint([lon, lat]);

  // The chart's arrow keys and its data table list the markers.
  React.useEffect(
    () => registry?.registerMarker(id, { label, coordinates: [lon, lat] }),
    [registry, id, label, lon, lat],
  );

  const hoverable = camera.isHoverable(`point:${label}`);
  const active = keyboardTarget?.key === `point:${label}`;
  const show = React.useCallback(() => {
    if (!hoverable) return;
    setHoveredFeatureIndex(null);
    setTooltipData(null);
    setMarkerTooltip?.({ label, coordinates: [lon, lat] });
  }, [hoverable, label, lat, lon, setHoveredFeatureIndex, setMarkerTooltip, setTooltipData]);

  const hide = React.useCallback(() => setMarkerTooltip?.(null), [setMarkerTooltip]);

  if (!point) return null;

  const r = size / 2;
  const d = markerShapePath(shape, r);
  const isPin = shape === "pin";
  const headY = isPin ? -r * 1.9 : 0;
  const zoomScale = zoom?.transformMatrix.scaleX ?? 1;
  const interactive = camera.enabled;
  const pulseClass = pulse === "hover" && !hoverable ? "hidden" : PULSE_CLASS[pulse];
  // Zoomed in on something else: stay clickable, skip the hover feedback.
  const hoverScale = hoverable
    ? "group-hover/marker:scale-115 group-data-active/marker:scale-115"
    : "";

  return (
    <g data-slot="choropleth-chart-marker" transform={`translate(${point[0]} ${point[1]})`}>
      <g
        className={cn("group/marker", interactive && "cursor-pointer", className)}
        data-active={active || undefined}
        onClick={(event) => {
          event.stopPropagation();
          if (interactive && !camera.wasDrag()) camera.focusPoint([lon, lat], label);
        }}
        onMouseEnter={show}
        onMouseLeave={hide}
        style={{
          // One size on screen while the camera and the drag zoom scale the map.
          transform: `scale(calc(1 / (var(${CHOROPLETH_CAMERA_SCALE_VAR}, 1) * ${zoomScale})))`,
        }}
      >
        {/* The hit area stays still while the shape scales. */}
        <circle cy={headY * 0.6} fill="transparent" r={Math.max(r * 2, 22)} />
        <circle
          className={cn(
            "pointer-events-none origin-center transform-fill motion-reduce:animate-none",
            pulseClass,
          )}
          cy={headY}
          fill="none"
          r={r}
          stroke={color}
          strokeWidth={1.5}
          style={pulse === "always" ? { animationDelay: pulseDelay(label) } : undefined}
        />
        {glow > 0 ? (
          <>
            <defs>
              <filter height="500%" id={glowId} width="500%" x="-200%" y="-200%">
                <feGaussianBlur stdDeviation={glow} />
              </filter>
            </defs>
            <path
              className={cn(
                hoverable && "group-hover/marker:scale-115 group-hover/marker:opacity-100",
                "pointer-events-none opacity-55 transition-[opacity,scale] duration-(--ok-dur-hover) ease-(--ok-ease-out) transform-fill group-data-active/marker:opacity-100 motion-reduce:transition-none",
                isPin ? "origin-bottom" : "origin-center",
              )}
              d={d}
              fill={color}
              filter={`url(#${glowId})`}
            />
          </>
        ) : null}
        <path
          className={cn(
            hoverScale,
            "transition-[scale] duration-(--ok-dur-hover) ease-(--ok-ease-out) transform-fill group-data-active/marker:stroke-(--ok-ring-color) motion-reduce:transition-none",
            isPin ? "origin-bottom" : "origin-center",
          )}
          d={d}
          fill={color}
          paintOrder="stroke"
          // No outline unless asked for; the keyboard still draws one.
          stroke={stroke ?? (active ? "var(--ok-ring-color)" : "none")}
          strokeWidth={stroke && !active ? strokeWidth : 3}
        />
        {isPin ? (
          <circle
            className="pointer-events-none"
            cy={headY}
            fill="var(--background)"
            r={r * 0.38}
          />
        ) : null}
        {showLabel ? (
          <text
            className="pointer-events-none select-none text-2xs font-medium"
            dy="0.35em"
            fill="var(--foreground)"
            paintOrder="stroke"
            stroke="var(--background)"
            strokeLinejoin="round"
            strokeWidth={3}
            // The label sits after the marker in the reading direction.
            textAnchor={rtl ? "end" : "start"}
            x={rtl ? -(r + 6) : r + 6}
            y={headY}
          >
            {label}
          </text>
        ) : null}
      </g>
    </g>
  );
});

ChoroplethMarker.displayName = "ChoroplethMarker";

export { ChoroplethMarker };
export type { ChoroplethMarkerProps, ChoroplethMarkerPulse };
