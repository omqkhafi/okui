// SPDX-License-Identifier: Apache-2.0
"use client";

// The two layers of a Choropleth chart that carry no data: the lines of longitude and latitude, and a
// pattern behind the map.

import * as m from "motion/react-m";
import * as React from "react";

import { BackgroundLayer, type BackgroundProps } from "@/components/okui/chart-background";
import {
  useChoroplethCamera,
  useChoroplethStable,
} from "@/components/okui/choropleth-chart-context";
import { graticulePath } from "@/lib/okui/choropleth-chart-core";

type ChoroplethGraticuleProps = {
  /** Line color. Default: `var(--chart-grid)` */
  stroke?: string;
  /** Line width. Default: 0.5 */
  strokeWidth?: number;
  /** Degrees between lines, `[longitude, latitude]`. Default: [10, 10] */
  step?: [number, number];
  /** Fades the lines out while the camera is focused on a region or marker. Default: true */
  hideOnFocus?: boolean;
};

const ChoroplethGraticule = React.memo(function ChoroplethGraticule({
  stroke = "var(--chart-grid)",
  strokeWidth = 0.5,
  step,
  hideOnFocus = true,
}: ChoroplethGraticuleProps) {
  const { rawPathGenerator } = useChoroplethStable();
  const { focusedKey } = useChoroplethCamera();
  const hidden = hideOnFocus && focusedKey !== null;
  const stepX = step?.[0];
  const stepY = step?.[1];

  const d = React.useMemo(
    () =>
      graticulePath(
        rawPathGenerator,
        stepX === undefined || stepY === undefined ? undefined : [stepX, stepY],
      ),
    [rawPathGenerator, stepX, stepY],
  );

  return (
    <g
      data-slot="choropleth-chart-graticule"
      style={{
        opacity: hidden ? 0 : 1,
        transition: "opacity var(--ok-dur-slow) var(--ok-ease-out)",
      }}
    >
      <path d={d} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
    </g>
  );
});

ChoroplethGraticule.displayName = "ChoroplethGraticule";

type ChoroplethBackgroundProps = BackgroundProps & {
  /** Fades the pattern out while the camera is focused. Default: false */
  hideOnFocus?: boolean;
};

/** The fade in of the pattern when the chart has none of its own to follow, in seconds. */
const BACKGROUND_ENTER_FADE_S = 0.42;

/**
 * A pattern behind the map, with the options of the `Background` of the cartesian charts. It does not
 * zoom, pan or tilt with the camera.
 */
function ChoroplethBackground({
  hideOnFocus = false,
  color = "var(--chart-grid)",
  ...props
}: ChoroplethBackgroundProps) {
  const { width, height, isLoaded, enterTransition } = useChoroplethStable();
  const { focusedKey } = useChoroplethCamera();
  const hidden = hideOnFocus && focusedKey !== null;
  return (
    <g
      style={{
        opacity: hidden ? 0 : 1,
        transition: "opacity var(--ok-dur-slow) var(--ok-ease-out)",
      }}
    >
      <m.g
        animate={{ opacity: isLoaded ? 1 : 0 }}
        initial={{ opacity: 0 }}
        transition={
          isLoaded
            ? (enterTransition ?? { duration: BACKGROUND_ENTER_FADE_S, ease: "easeOut" })
            : { duration: 0 }
        }
      >
        <BackgroundLayer {...props} color={color} height={height} width={width} />
      </m.g>
    </g>
  );
}

ChoroplethBackground.displayName = "ChoroplethBackground";

export { ChoroplethBackground, ChoroplethGraticule };
export type { ChoroplethBackgroundProps, ChoroplethGraticuleProps };
