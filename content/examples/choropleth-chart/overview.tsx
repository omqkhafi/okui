import type { FeatureCollection, Geometry } from "geojson";
import * as React from "react";

import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethTooltip,
  ChoroplethZoomControls,
} from "@/components/okui/choropleth-chart";

type Countries = FeatureCollection<Geometry, { name?: string }>;

// The world's countries, loaded when the example is on screen.
function useCountries() {
  const [countries, setCountries] = React.useState<Countries | null>(null);
  React.useEffect(() => {
    let live = true;
    void Promise.all([import("topojson-client"), import("world-atlas/countries-110m.json")]).then(
      ([{ feature }, atlas]) => {
        if (!live) return;
        const topology = atlas.default as unknown as Parameters<typeof feature>[0];
        setCountries(feature(topology, topology.objects.countries!) as unknown as Countries);
      },
    );
    return () => {
      live = false;
    };
  }, []);
  return countries;
}

// Drag, scroll or pinch to move the map, or use the two buttons.
export default function ChoroplethChartOverviewExample() {
  const countries = useCountries();
  if (!countries) {
    return (
      <div
        className="ok-text flex w-full items-center justify-center text-sm text-muted-foreground"
        style={{ aspectRatio: "16 / 9" }}
      >
        Loading map data...
      </div>
    );
  }
  return (
    <ChoroplethChart data={countries} zoomEnabled aria-label="World map of countries">
      <ChoroplethFeature fill="var(--chart-3)" />
      <ChoroplethTooltip />
      <ChoroplethZoomControls />
    </ChoroplethChart>
  );
}
