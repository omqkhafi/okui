import type { FeatureCollection, Geometry } from "geojson";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethGraticule,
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

// دول مظللة بعدد الزوار، مع الاتجاه تحت الخريطة.
export default function ChoroplethChartInteractiveExample() {
  const countries = useCountries();
  if (!countries) {
    return (
      <div
        className="ok-text flex w-full items-center justify-center text-sm text-muted-foreground"
        style={{ aspectRatio: "2 / 1" }}
      >
        جارٍ تحميل بيانات الخريطة...
      </div>
    );
  }
  return (
    <div className="ok-text flex w-full flex-col gap-2 text-sm">
      <ChoroplethChart
        data={countries}
        aspectRatio="2 / 1"
        margin={{ top: 8, end: 8, bottom: 40, start: 8 }}
        aria-label="الزوار حسب الدولة"
      >
        <ChoroplethGraticule />
        <ChoroplethFeature getFeatureColor={getVisitorColor} />
        <ChoroplethTooltip getFeatureValue={getVisitors} valueLabel="الزوار" />
      </ChoroplethChart>
      <p className="flex items-center gap-2 font-medium">
        ارتفاع بنسبة 5.2% هذا الشهر
        <Icon icon={ArrowUpRight01Icon} size={16} />
      </p>
      <p className="text-muted-foreground">الزوار حسب الدولة خلال آخر 30 يومًا</p>
    </div>
  );
}
