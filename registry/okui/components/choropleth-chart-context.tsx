// SPDX-License-Identifier: Apache-2.0
"use client";

// What the parts of a Choropleth chart share: the projected map, what is pointed at, the camera, the
// zoom and pan, and the registry the tooltip and the markers tell the chart about themselves.

import type { FeatureCollection, GeoJSON, Geometry } from "geojson";
import type { Transition } from "motion/react";
import * as React from "react";

import type { ZoomInstance } from "@/hooks/okui/use-choropleth-zoom";
import type { Direction, Margin } from "@/lib/okui/chart-core";
import type {
  ChoroplethFeature,
  ChoroplethFeatureProperties,
} from "@/lib/okui/choropleth-chart-core";

// --- Zoom ------------------------------------------------------------------------------------------

/** The zoom and pan of the map, when `zoomEnabled` is set. */
type ChoroplethZoomValue = {
  zoom: ZoomInstance<SVGSVGElement> | null;
  /** Zooms by one step, as a button or a key does, and says the level the map is left at. */
  stepZoom: (factor: number) => void;
  /** Puts the map back, and says so. */
  resetZoom: () => void;
};

const ChoroplethZoomContext = React.createContext<ChoroplethZoomValue>({
  zoom: null,
  stepZoom: () => {},
  resetZoom: () => {},
});

function useChoroplethZoom() {
  return React.useContext(ChoroplethZoomContext);
}

// --- Camera ----------------------------------------------------------------------------------------

type ChoroplethCameraApi = {
  /** Click-to-zoom is on. */
  enabled: boolean;
  /** Key of the focused region (`feature:<index>`) or marker (`point:<label>`). */
  focusedKey: string | null;
  /** Index of the focused region, or null (nothing or a marker is focused). */
  focusedFeatureIndex: number | null;
  /** Camera scale cap (`focusMaxZoom`). */
  maxZoom: number;
  /**
   * Whether hovering `key` (`feature:<index>` / `point:<label>`) should react. While zoomed in only
   * the focused target does; the rest stay clickable.
   */
  isHoverable: (key: string) => boolean;
  focusFeature: (index: number) => void;
  focusPoint: (coordinates: [number, number], key: string) => void;
  reset: () => void;
  /** True when the last pointer press moved enough to count as a drag. */
  wasDrag: () => boolean;
};

const noop = () => undefined;

const ChoroplethCameraContext = React.createContext<ChoroplethCameraApi>({
  enabled: false,
  focusedKey: null,
  focusedFeatureIndex: null,
  maxZoom: 1,
  isHoverable: () => true,
  focusFeature: noop,
  focusPoint: noop,
  reset: noop,
  wasDrag: () => false,
});

/** Read or drive the camera from your own components. */
function useChoroplethCamera(): ChoroplethCameraApi {
  return React.useContext(ChoroplethCameraContext);
}

// --- Registry --------------------------------------------------------------------------------------

/** How the tooltip reads a region, which the data table and the announcements read too. */
type ChoroplethAccessors = {
  getFeatureName?: (feature: ChoroplethFeature, index: number) => string;
  getFeatureValue?: (feature: ChoroplethFeature, index: number) => number | undefined;
  formatValue?: (value: number) => string;
  valueLabel?: string;
};

type ChoroplethMarkerEntry = { label: string; coordinates: [number, number] };

type ChoroplethRegistry = {
  /** Returns the way to take them back. */
  registerAccessors: (accessors: ChoroplethAccessors) => () => void;
  registerMarker: (id: string, marker: ChoroplethMarkerEntry) => () => void;
};

const ChoroplethRegistryContext = React.createContext<ChoroplethRegistry | null>(null);

// --- Hover -----------------------------------------------------------------------------------------

type ChoroplethTooltipData = {
  featureIndex: number;
  x: number;
  y: number;
  feature: ChoroplethFeature;
};

/** Hovered or keyboard-active `ChoroplethMarker`, shown by `ChoroplethTooltip`. */
type ChoroplethMarkerTooltipData = ChoroplethMarkerEntry;

type ChoroplethInteractionContextValue = {
  hoveredFeatureIndex: number | null;
  setHoveredFeatureIndex: (index: number | null) => void;
  tooltipData: ChoroplethTooltipData | null;
  setTooltipData: React.Dispatch<React.SetStateAction<ChoroplethTooltipData | null>>;
  markerTooltip?: ChoroplethMarkerTooltipData | null;
  setMarkerTooltip?: (marker: ChoroplethMarkerTooltipData | null) => void;
  /**
   * Where the keyboard is: the key of the target and its place on screen, which the tooltip is put at
   * instead of the pointer. Null while the pointer leads.
   */
  keyboardTarget?: { key: string; x: number; y: number } | null;
};

// --- Stable ----------------------------------------------------------------------------------------

type ChoroplethStableContextValue = {
  // Geo data
  features: ChoroplethFeature[];
  featureCollection: FeatureCollection<Geometry, ChoroplethFeatureProperties>;
  /** Precomputed SVG path strings, one per feature index. */
  featurePaths: readonly (string | null)[];
  /** Projects a feature to its path. */
  pathGenerator: (feature: ChoroplethFeature) => string | undefined;
  /** Raw path function for the graticule (accepts any geo object). */
  rawPathGenerator: (geo: GeoJSON) => string | null;
  /** Projects geographic coordinates to screen coordinates. */
  projectPoint: (coords: [number, number]) => [number, number] | null;
  // Dimensions
  width: number;
  height: number;
  innerWidth: number;
  innerHeight: number;
  margin: Margin;
  containerRef: React.RefObject<HTMLDivElement | null>;
  // Animation
  isLoaded: boolean;
  animationDuration: number;
  enterTransition?: Transition;
  revealEpoch: number;
  // Language and direction
  dir: Direction;
  rtl: boolean;
  locale: string;
  /** The name of a region: its localized country name when known, else the one in the data. */
  featureName: (index: number) => string;
};

type ChoroplethContextValue = ChoroplethStableContextValue & ChoroplethInteractionContextValue;

const ChoroplethStableContext = React.createContext<ChoroplethStableContextValue | null>(null);
const ChoroplethInteractionContext = React.createContext<ChoroplethInteractionContextValue | null>(
  null,
);

function ChoroplethStableProvider({
  children,
  value,
}: {
  children: React.ReactNode;
  value: ChoroplethStableContextValue;
}) {
  return (
    <ChoroplethStableContext.Provider value={value}>{children}</ChoroplethStableContext.Provider>
  );
}

function ChoroplethProvider({
  children,
  value,
}: {
  children: React.ReactNode;
  value: ChoroplethContextValue;
}) {
  return (
    <ChoroplethStableProvider value={value}>
      <ChoroplethInteractionContext.Provider value={value}>
        {children}
      </ChoroplethInteractionContext.Provider>
    </ChoroplethStableProvider>
  );
}

function useChoroplethStable(): ChoroplethStableContextValue {
  const context = React.useContext(ChoroplethStableContext);
  if (!context) throw new Error("useChoroplethStable must be used within a ChoroplethProvider");
  return context;
}

function useChoroplethInteraction(): ChoroplethInteractionContextValue {
  const context = React.useContext(ChoroplethInteractionContext);
  if (!context)
    throw new Error("useChoroplethInteraction must be used within a ChoroplethProvider");
  return context;
}

function useChoropleth(): ChoroplethContextValue {
  return { ...useChoroplethStable(), ...useChoroplethInteraction() };
}

export {
  ChoroplethCameraContext,
  ChoroplethInteractionContext,
  ChoroplethProvider,
  ChoroplethRegistryContext,
  ChoroplethStableProvider,
  ChoroplethZoomContext,
  useChoropleth,
  useChoroplethCamera,
  useChoroplethInteraction,
  useChoroplethStable,
  useChoroplethZoom,
};
export type {
  ChoroplethAccessors,
  ChoroplethCameraApi,
  ChoroplethContextValue,
  ChoroplethInteractionContextValue,
  ChoroplethMarkerEntry,
  ChoroplethMarkerTooltipData,
  ChoroplethRegistry,
  ChoroplethStableContextValue,
  ChoroplethTooltipData,
};
