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

// لا رمز دولة لهذه المناطق الثلاث في البيانات، فنسمّيها بأنفسنا.
const UNCODED_NAMES: Record<string, string> = {
  Kosovo: "كوسوفو",
  "N. Cyprus": "شمال قبرص",
  Somaliland: "أرض الصومال",
};

// دول العالم، تُحمَّل عند ظهور المثال.
function useCountries() {
  const [countries, setCountries] = React.useState<Countries | null>(null);
  React.useEffect(() => {
    let live = true;
    void Promise.all([import("topojson-client"), import("world-atlas/countries-110m.json")]).then(
      ([{ feature }, atlas]) => {
        if (!live) return;
        const topology = atlas.default as unknown as Parameters<typeof feature>[0];
        const countries = feature(topology, topology.objects.countries!) as unknown as Countries;
        for (const { properties } of countries.features) {
          const name = UNCODED_NAMES[properties.name ?? ""];
          if (name) properties.name = name;
        }
        setCountries(countries);
      },
    );
    return () => {
      live = false;
    };
  }, []);
  return countries;
}

const cities: { label: string; coordinates: [number, number] }[] = [
  { label: "لندن", coordinates: [-0.13, 51.51] },
  { label: "نيويورك", coordinates: [-74.01, 40.71] },
  { label: "طوكيو", coordinates: [139.69, 35.69] },
  { label: "ساو باولو", coordinates: [-46.63, -23.55] },
  { label: "سيدني", coordinates: [151.21, -33.87] },
];

// يدور المنظور مع المؤشر. انقر للاقتراب.
export default function ChoroplethChartPointerCameraExample() {
  const countries = useCountries();
  if (!countries) {
    return (
      <div
        className="ok-text flex w-full items-center justify-center text-sm text-muted-foreground"
        style={{ aspectRatio: "16 / 9" }}
      >
        جارٍ تحميل بيانات الخريطة...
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
      aria-label="خريطة العالم بالدول"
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
