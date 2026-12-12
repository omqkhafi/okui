import type { FeatureCollection, Geometry } from "geojson";
import * as React from "react";

import {
  ChoroplethBackground,
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethMarker,
  ChoroplethTooltip,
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

const cities: { label: string; coordinates: [number, number] }[] = [
  { label: "London", coordinates: [-0.13, 51.51] },
  { label: "New York", coordinates: [-74.01, 40.71] },
  { label: "Tokyo", coordinates: [139.69, 35.69] },
  { label: "São Paulo", coordinates: [-46.63, -23.55] },
  { label: "Sydney", coordinates: [151.21, -33.87] },
];

// The view turns with the pointer. Click to fly in.
export default function ChoroplethChartPointerCameraExample() {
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
      perspective={{
        overview: { view: "pointer", yaw: 14, tilt: 18 },
        focus: { view: "auto", tilt: 28 },
      }}
      aria-label="World map of countries"
    >
      <ChoroplethBackground hideOnFocus pattern="dots" />
      <ChoroplethFeature fill="var(--chart-scale-02)" />
      {cities.map((city) => (
        <ChoroplethMarker
          key={city.label}
          color="var(--chart-line-primary)"
          glow={6}
          pulse="always"
          shape="pin"
          size={10}
          {...city}
        />
      ))}
      <ChoroplethTooltip />
    </ChoroplethChart>
  );
}
