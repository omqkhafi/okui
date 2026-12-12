import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethGraticule,
  ChoroplethMarker,
  ChoroplethTooltip,
  type ChoroplethFeatureData,
} from "@/components/okui/choropleth-chart";
import { unBoundaries, useUnWorld } from "./un-world";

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
  { label: "لندن", coordinates: [-0.13, 51.51] },
  { label: "نيويورك", coordinates: [-74.01, 40.71] },
  { label: "طوكيو", coordinates: [139.69, 35.69] },
  { label: "ساو باولو", coordinates: [-46.63, -23.55] },
  { label: "سيدني", coordinates: [151.21, -33.87] },
];

// انقر على دولة أو مدينة للانتقال إليها، ثم انقر ثانية للعودة.
export default function ChoroplethChartClickToZoomExample() {
  const world = useUnWorld("ar");
  if (!world) {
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
      data={world.countries}
      clickToZoom
      perspective={{ focus: { view: "auto", tilt: 24 } }}
      aria-label="الزوار حسب الدولة"
    >
      <ChoroplethGraticule stroke="var(--chart-grid)" />
      <ChoroplethFeature getFeatureColor={getVisitorColor} />
      {unBoundaries(world)}
      {cities.map((city) => (
        <ChoroplethMarker key={city.label} {...city} />
      ))}
      <ChoroplethTooltip getFeatureValue={getVisitors} valueLabel="الزوار" />
    </ChoroplethChart>
  );
}
