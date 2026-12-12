// SPDX-License-Identifier: Apache-2.0
"use client";

// The camera of a Choropleth chart: the flight to a region or a marker and back, and the 3D tilt and
// turn of the map. It moves the SVG and the plane it sits on directly, with no React renders.

import {
  type AnimationPlaybackControls,
  animate,
  type MotionValue,
  useMotionValue,
} from "motion/react";
import * as React from "react";

import type { ChoroplethCameraApi } from "@/components/okui/choropleth-chart-context";
import {
  cameraTransform,
  type ChoroplethFeature,
  type ChoroplethMercator,
  type ChoroplethView,
  type ChoroplethViewSide,
  DEFAULT_CHOROPLETH_ZOOM_EASE,
  frameFeature,
  signedYaw,
} from "@/lib/okui/choropleth-chart-core";

type ChoroplethOverviewView = {
  /**
   * Camera when zoomed out. `pointer` swings between west and east as the pointer moves across the
   * map. Default: `"flat"`
   */
  view?: ChoroplethViewSide | "pointer";
  /** Side-to-side rotation in degrees. Default: 18 */
  yaw?: number;
  /** Lean back in degrees (0 is top-down). Default: 0 */
  tilt?: number;
};

type ChoroplethFocusView = {
  /**
   * Camera after picking a region or marker. `auto` looks from the side of the map the focused point
   * is on. Default: same as `overview`
   */
  view?: ChoroplethViewSide | "auto";
  /** Side-to-side rotation in degrees. Default: 18 */
  yaw?: number;
  /** Lean back in degrees. Default: 0 */
  tilt?: number;
};

type ChoroplethPerspective = {
  overview?: ChoroplethOverviewView;
  focus?: ChoroplethFocusView;
  /** CSS `perspective` distance in px, lower is more dramatic. Default: 1600 */
  depth?: number;
  /**
   * Fades the map out toward the chart's edges (% of width/height per side) so the map dissolves into
   * the frame instead of meeting it at a hard edge. Default: 0
   */
  edgeFade?: number;
};

type ChoroplethZoomTransition = {
  /** Duration in ms. Default: 700 */
  duration?: number;
  /** Cubic-bezier control points. Default: ease-in-out quint */
  ease?: readonly [number, number, number, number];
};

const DEFAULT_YAW = 18;
const POINTER_SPRING = { type: "spring", stiffness: 90, damping: 20 } as const;
const DRAG_CLICK_TOLERANCE = 5;

/** CSS variable carrying the camera scale, for counter-scaled overlays. */
const CHOROPLETH_CAMERA_SCALE_VAR = "--choropleth-camera-k";

type UseCameraOptions = {
  width: number;
  height: number;
  mercator: ChoroplethMercator;
  features: readonly ChoroplethFeature[];
  clickToZoom: boolean;
  focusMaxZoom: number;
  perspective?: ChoroplethPerspective;
  zoomTransition?: ChoroplethZoomTransition;
  /** Clears drag and wheel zoom before a camera move so the two do not compound. */
  onBeforeFocus?: () => void;
  /** True for people who ask for less motion: the camera jumps and does not follow the pointer. */
  reduceMotion: boolean;
};

type ChoroplethCameraController = {
  api: ChoroplethCameraApi;
  cameraRef: React.RefObject<SVGGElement | null>;
  svgRef: React.RefObject<SVGSVGElement | null>;
  planeRef: React.RefObject<HTMLDivElement | null>;
  /** The view the camera is flying to, or is at. */
  targetRef: React.RefObject<ChoroplethView>;
  yaw: MotionValue<number>;
  tilt: MotionValue<number>;
  depth: number;
  hasPerspective: boolean;
  /** Viewport edge fade in % per side; 0 when there is no perspective. */
  edgeFade: number;
  /** The fade is showing: the map is tilted or the camera is focused. */
  edgeFadeActive: boolean;
  onPointerDown: (event: React.PointerEvent) => void;
  onPointerMove: (event: React.PointerEvent) => void;
  onPointerLeave: () => void;
};

function useChoroplethCameraController({
  width,
  height,
  mercator,
  features,
  clickToZoom,
  focusMaxZoom,
  perspective,
  zoomTransition,
  onBeforeFocus,
  reduceMotion,
}: UseCameraOptions): ChoroplethCameraController {
  const cameraRef = React.useRef<SVGGElement | null>(null);
  const svgRef = React.useRef<SVGSVGElement | null>(null);
  const planeRef = React.useRef<HTMLDivElement | null>(null);
  const viewRef = React.useRef<ChoroplethView>({ cx: width / 2, cy: height / 2, k: 1 });
  const targetRef = React.useRef<ChoroplethView>({ cx: width / 2, cy: height / 2, k: 1 });
  const flight = React.useRef<AnimationPlaybackControls | null>(null);
  const yawAnim = React.useRef<AnimationPlaybackControls | null>(null);
  const tiltAnim = React.useRef<AnimationPlaybackControls | null>(null);
  const pressRef = React.useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [focusedKey, setFocusedKey] = React.useState<string | null>(null);
  const size = `${width}x${height}`;
  const [framedSize, setFramedSize] = React.useState(size);
  if (framedSize !== size) {
    setFramedSize(size);
    setFocusedKey(null);
  }

  const overview = perspective?.overview;
  const focus = perspective?.focus;
  const overviewView = overview?.view ?? "flat";
  const overviewYaw = overview?.yaw ?? DEFAULT_YAW;
  const overviewTilt = overview?.tilt ?? 0;
  const focusView = focus?.view;
  const focusYaw = focus?.yaw ?? overviewYaw;
  const focusTilt = focus?.tilt ?? overviewTilt;
  const depth = perspective?.depth ?? 1600;

  const overviewStaticYaw = overviewView === "pointer" ? 0 : signedYaw(overviewView, overviewYaw);

  const yaw = useMotionValue(overviewStaticYaw);
  const tilt = useMotionValue(overviewTilt);

  const hasPerspective =
    perspective !== undefined &&
    (overviewView !== "flat" ||
      overviewTilt !== 0 ||
      (focusView !== undefined && focusView !== "flat") ||
      focusTilt !== 0);

  const duration = reduceMotion ? 0 : (zoomTransition?.duration ?? 700) / 1000;
  const easeKey = (zoomTransition?.ease ?? DEFAULT_CHOROPLETH_ZOOM_EASE).join(",");
  const ease = React.useMemo(
    () => easeKey.split(",").map(Number) as [number, number, number, number],
    [easeKey],
  );

  const applyView = React.useCallback(
    (view: ChoroplethView) => {
      viewRef.current = view;
      cameraRef.current?.setAttribute("transform", cameraTransform(view, width, height));
      svgRef.current?.style.setProperty(CHOROPLETH_CAMERA_SCALE_VAR, String(view.k));
    },
    [width, height],
  );

  const moveAngles = React.useCallback(
    (nextYaw: number, nextTilt: number) => {
      yawAnim.current?.stop();
      tiltAnim.current?.stop();
      if (duration === 0) {
        yaw.set(nextYaw);
        tilt.set(nextTilt);
        return;
      }
      const options = { duration, ease };
      yawAnim.current = animate(yaw, nextYaw, options);
      tiltAnim.current = animate(tilt, nextTilt, options);
    },
    [duration, ease, tilt, yaw],
  );

  const flyTo = React.useCallback(
    (target: ChoroplethView) => {
      targetRef.current = target;
      flight.current?.stop();
      if (duration === 0) {
        applyView(target);
        return;
      }
      const from = { ...viewRef.current };
      const logFrom = Math.log(from.k);
      const logTo = Math.log(target.k);
      // Centre moves linearly, scale geometrically: one steady camera move instead of a swoop that
      // overshoots on the way in.
      flight.current = animate(0, 1, {
        duration,
        ease,
        onUpdate: (t) =>
          applyView({
            cx: from.cx + (target.cx - from.cx) * t,
            cy: from.cy + (target.cy - from.cy) * t,
            k: Math.exp(logFrom + (logTo - logFrom) * t),
          }),
      });
    },
    [applyView, duration, ease],
  );

  const focusAngles = React.useCallback(
    (cx: number) => {
      if (!perspective) return;
      let side: ChoroplethViewSide;
      if (focusView === "auto") {
        side = cx < width / 2 ? "west" : "east";
      } else if (focusView) {
        side = focusView;
      } else {
        side = overviewView === "pointer" ? "flat" : overviewView;
      }
      moveAngles(signedYaw(side, focusYaw), focusTilt);
    },
    [focusTilt, focusView, focusYaw, moveAngles, overviewView, perspective, width],
  );

  const reset = React.useCallback(() => {
    setFocusedKey(null);
    flyTo({ cx: width / 2, cy: height / 2, k: 1 });
    moveAngles(overviewStaticYaw, overviewTilt);
  }, [flyTo, height, moveAngles, overviewStaticYaw, overviewTilt, width]);

  const focusFeature = React.useCallback(
    (index: number) => {
      const key = `feature:${index}`;
      if (focusedKey === key) {
        reset();
        return;
      }
      const feature = features[index];
      if (!feature) return;
      const view = frameFeature(mercator, feature, width, height, focusMaxZoom);
      if (!view) return;
      onBeforeFocus?.();
      setFocusedKey(key);
      flyTo(view);
      focusAngles(view.cx);
    },
    [
      features,
      flyTo,
      focusAngles,
      focusMaxZoom,
      focusedKey,
      height,
      mercator,
      onBeforeFocus,
      reset,
      width,
    ],
  );

  const focusPoint = React.useCallback(
    (coordinates: [number, number], key: string) => {
      const pointKey = `point:${key}`;
      if (focusedKey === pointKey) {
        reset();
        return;
      }
      const projected = mercator.projection(coordinates);
      if (!projected) return;
      const [cx, cy] = projected;
      onBeforeFocus?.();
      setFocusedKey(pointKey);
      flyTo({ cx, cy, k: Math.min(focusMaxZoom, 4) });
      focusAngles(cx);
    },
    [focusAngles, flyTo, focusMaxZoom, focusedKey, mercator, onBeforeFocus, reset],
  );

  // Size change: the projection is rebuilt, so the camera starts over.
  React.useEffect(() => {
    flight.current?.stop();
    targetRef.current = { cx: width / 2, cy: height / 2, k: 1 };
    applyView(targetRef.current);
  }, [applyView, width, height]);

  // Perspective settings changed: settle on the matching angles.
  React.useEffect(() => {
    if (focusedKey === null) moveAngles(overviewStaticYaw, overviewTilt);
  }, [focusedKey, moveAngles, overviewStaticYaw, overviewTilt]);

  // The plane transform follows the motion values without React renders.
  React.useEffect(() => {
    const write = () => {
      const plane = planeRef.current;
      if (plane) plane.style.transform = `rotateX(${tilt.get()}deg) rotateY(${yaw.get()}deg)`;
    };
    write();
    const offYaw = yaw.on("change", write);
    const offTilt = tilt.on("change", write);
    return () => {
      offYaw();
      offTilt();
    };
  }, [tilt, yaw]);

  React.useEffect(
    () => () => {
      flight.current?.stop();
      yawAnim.current?.stop();
      tiltAnim.current?.stop();
    },
    [],
  );

  const followsPointer =
    perspective !== undefined && overviewView === "pointer" && focusedKey === null && !reduceMotion;

  const onPointerMove = React.useCallback(
    (event: React.PointerEvent) => {
      const press = pressRef.current;
      if (
        press &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) > DRAG_CLICK_TOLERANCE
      ) {
        press.moved = true;
      }
      if (!followsPointer) return;
      const box = event.currentTarget.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
      // Left edge is seen from the west, right edge from the east.
      yawAnim.current?.stop();
      yawAnim.current = animate(yaw, overviewYaw - 2 * overviewYaw * t, POINTER_SPRING);
    },
    [followsPointer, overviewYaw, yaw],
  );

  const onPointerLeave = React.useCallback(() => {
    if (!followsPointer) return;
    yawAnim.current?.stop();
    yawAnim.current = animate(yaw, 0, POINTER_SPRING);
  }, [followsPointer, yaw]);

  const onPointerDown = React.useCallback((event: React.PointerEvent) => {
    pressRef.current = { x: event.clientX, y: event.clientY, moved: false };
  }, []);

  const wasDrag = React.useCallback(() => pressRef.current?.moved ?? false, []);

  const api = React.useMemo<ChoroplethCameraApi>(
    () => ({
      enabled: clickToZoom,
      focusedKey,
      focusedFeatureIndex: focusedKey?.startsWith("feature:")
        ? Number(focusedKey.slice("feature:".length))
        : null,
      maxZoom: focusMaxZoom,
      isHoverable: (key: string) => focusedKey === null || focusedKey === key,
      focusFeature,
      focusPoint,
      reset,
      wasDrag,
    }),
    [clickToZoom, focusFeature, focusMaxZoom, focusPoint, focusedKey, reset, wasDrag],
  );

  return {
    api,
    cameraRef,
    svgRef,
    planeRef,
    targetRef,
    yaw,
    tilt,
    depth,
    hasPerspective,
    edgeFade: hasPerspective ? Math.min(45, Math.max(0, perspective?.edgeFade ?? 0)) : 0,
    edgeFadeActive: focusedKey !== null || overviewView !== "flat" || overviewTilt !== 0,
    onPointerDown,
    onPointerMove,
    onPointerLeave,
  };
}

export { CHOROPLETH_CAMERA_SCALE_VAR, useChoroplethCameraController };
export type {
  ChoroplethCameraController,
  ChoroplethFocusView,
  ChoroplethOverviewView,
  ChoroplethPerspective,
  ChoroplethViewSide,
  ChoroplethZoomTransition,
};
