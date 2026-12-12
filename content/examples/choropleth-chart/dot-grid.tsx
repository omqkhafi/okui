import type { FeatureCollection, Geometry } from "geojson";
import * as React from "react";

import {
  ChoroplethChart,
  ChoroplethDotGrid,
  ChoroplethMarker,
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

function getVisitorColor(feature: ChoroplethFeatureData) {
  const visitors = getVisitors(feature);
  if (!visitors) return "var(--chart-scale-01)";
  if (visitors >= 17) return "var(--chart-scale-05)";
  if (visitors >= 9) return "var(--chart-scale-04)";
  if (visitors >= 5) return "var(--chart-scale-03)";
  return "var(--chart-scale-02)";
}

const cities: { label: string; coordinates: [number, number] }[] = [
  { label: "London", coordinates: [-0.13, 51.51] },
  { label: "New York", coordinates: [-74.01, 40.71] },
  { label: "Tokyo", coordinates: [139.69, 35.69] },
  { label: "São Paulo", coordinates: [-46.63, -23.55] },
  { label: "Sydney", coordinates: [151.21, -33.87] },
];

// The same countries as a field of dots, leaning back.
export default function ChoroplethChartDotGridExample() {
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
      clickToZoom
      focusMaxZoom={2}
      perspective={{ overview: { tilt: 30 }, focus: { view: "auto", yaw: 10, tilt: 24 } }}
      aria-label="Visitors by country"
    >
      <ChoroplethDotGrid
        edgeFade={20}
        fadedOpacity={0.5}
        getFeatureColor={getVisitorColor}
        oceanOpacity={0.35}
      />
      {cities.map((city) => (
        <ChoroplethMarker key={city.label} color="var(--chart-line-primary)" size={12} {...city} />
      ))}
      <ChoroplethTooltip getFeatureValue={getVisitors} valueLabel="Visitors" />
    </ChoroplethChart>
  );
}
