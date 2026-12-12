import type { FeatureCollection, Geometry } from "geojson";
import * as React from "react";

import { DitherPattern } from "@/components/okui/chart-dither";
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

const visitorsByCountry: Record<string, number> = {
  "United States of America": 18,
  "United Kingdom": 12,
  Germany: 17,
  France: 9,
  Canada: 8,
  Australia: 6,
  Netherlands: 5,
  Brazil: 7,
  India: 11,
  Japan: 4,
  Spain: 3,
  Italy: 6,
  Mexico: 5,
  Poland: 4,
  Sweden: 3,
  Belgium: 2,
  Switzerland: 2,
  Austria: 1,
  Norway: 2,
  Denmark: 1,
  Ireland: 3,
  Portugal: 2,
  "New Zealand": 1,
  Finland: 1,
  "South Africa": 4,
  Argentina: 3,
  Indonesia: 2,
  Philippines: 3,
  Thailand: 2,
  Vietnam: 1,
};

function getVisitors(feature: ChoroplethFeatureData) {
  return visitorsByCountry[feature.properties?.name ?? ""];
}

// Densest first: each band of visitors fills with fewer cells than the one before.
const tones = [1, 0.7, 0.45, 0.25];

function getDither(feature: ChoroplethFeatureData) {
  const visitors = getVisitors(feature);
  if (!visitors) return "var(--chart-scale-01)";
  if (visitors >= 17) return "url(#choropleth-dither-0)";
  if (visitors >= 9) return "url(#choropleth-dither-1)";
  if (visitors >= 5) return "url(#choropleth-dither-2)";
  return "url(#choropleth-dither-3)";
}

// Visitors as the density of a dither.
export default function ChoroplethChartDitherExample() {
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
      aria-label="Visitors by country"
    >
      <ChoroplethFeature
        patterns={tones.map((tone, index) => (
          <DitherPattern
            key={tone}
            id={`choropleth-dither-${index}`}
            kind="flat"
            from={tone}
            color="var(--chart-scale-05)"
          />
        ))}
        getFeatureColor={getDither}
      />
      <ChoroplethTooltip getFeatureValue={getVisitors} valueLabel="Visitors" />
    </ChoroplethChart>
  );
}
