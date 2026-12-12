import type { FeatureCollection, Geometry } from "geojson";
import { geoCentroid } from "d3-geo";
import * as React from "react";

import { PatternPreset } from "@/components/okui/chart-patterns";
import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethTooltip,
  type ChoroplethFeatureData,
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

// Each part of the world has a texture of its own, so color is not the only sign.
const regions = {
  americas: { label: "Americas", preset: "diagonal-up", color: "var(--chart-scale-05)" },
  europe: { label: "Europe", preset: "dots", color: "var(--chart-2)" },
  asia: { label: "Asia", preset: "grid", color: "var(--chart-scale-04)" },
  africa: { label: "Africa", preset: "diagonal-down", color: "var(--muted-foreground)" },
  oceania: { label: "Oceania", preset: "horizontal", color: "var(--chart-scale-03)" },
} as const;

// The part of the world is said too: in the tooltip, the data table and to screen readers.
const order = Object.keys(regions) as (keyof typeof regions)[];

function getRegion(feature: ChoroplethFeatureData): keyof typeof regions {
  const [lon, lat] = geoCentroid(feature);
  const name = feature.properties?.name;
  if (lon < -30) return "americas";
  if (lat < -60) return "oceania";
  if (lon <= 45 && lat > 36) return "europe";
  if (name === "Eritrea" || (lon >= -20 && lon <= 52 && lat < 37 && (lon < 34 || lat < 12))) {
    return "africa";
  }
  return lon > 110 && lat < 0 && name !== "Indonesia" ? "oceania" : "asia";
}

// A pattern for each part of the world.
export default function ChoroplethChartPatternsExample() {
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
    <ChoroplethChart
      data={countries}
      margin={{ top: 8, end: 8, bottom: 40, start: 8 }}
      aria-label="Countries by part of the world"
    >
      <ChoroplethFeature
        patterns={Object.entries(regions).map(([id, { preset, color }]) => (
          <PatternPreset
            key={id}
            id={`choropleth-region-${id}`}
            preset={preset}
            color={color}
            strokeWidth={1.5}
          />
        ))}
        getFeaturePattern={(feature) => `choropleth-region-${getRegion(feature)}`}
      />
      <ChoroplethTooltip
        formatValue={(index) => regions[order[index]!].label}
        getFeatureValue={(feature) => order.indexOf(getRegion(feature))}
        valueLabel="Part of the world"
      />
    </ChoroplethChart>
  );
}
