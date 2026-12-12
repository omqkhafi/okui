import type { FeatureCollection, Geometry } from "geojson";
import * as React from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethTooltip,
  type ChoroplethFeatureData,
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

const legend = [
  { label: "17 فأكثر", color: "var(--chart-scale-05)" },
  { label: "من 9 إلى 16", color: "var(--chart-scale-04)" },
  { label: "من 5 إلى 8", color: "var(--chart-scale-03)" },
  { label: "من 1 إلى 4", color: "var(--chart-scale-02)" },
  { label: "لا يوجد", color: "var(--chart-scale-01)" },
];

// ليس للمخطط خلفية خاصة، فيأخذ خلفية البطاقة.
export default function ChoroplethChartInCardExample() {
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
    <Card className="w-full">
      <CardHeader>
        <CardTitle>الزوار حسب الدولة</CardTitle>
        <CardDescription>آخر 30 يومًا</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ChoroplethChart data={countries} aria-label="الزوار حسب الدولة">
          <ChoroplethFeature getFeatureColor={getVisitorColor} />
          <ChoroplethTooltip getFeatureValue={getVisitors} valueLabel="الزوار" />
        </ChoroplethChart>
        <ul className="ok-text flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
          {legend.map(({ label, color }) => (
            <li key={label} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-[2px] border border-border"
                style={{ backgroundColor: color }}
              />
              {label}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
