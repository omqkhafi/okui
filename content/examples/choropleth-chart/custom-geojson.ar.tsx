import type { Feature, FeatureCollection, Polygon } from "geojson";

import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethTooltip,
  type ChoroplethFeatureData,
} from "@/components/okui/choropleth-chart";

// مناطقك أنت: أي GeoJSON يصلح. تدور الحلقات مع عقارب الساعة كما يتوقع الإسقاط.
type District = { name: string; sales: number };

function district(name: string, sales: number, ring: number[][]): Feature<Polygon, District> {
  return {
    type: "Feature",
    properties: { name, sales },
    geometry: { type: "Polygon", coordinates: [ring] },
  };
}

const districts: FeatureCollection<Polygon, District> = {
  type: "FeatureCollection",
  features: [
    district("المرتفعات", 42, [
      [-108, 14],
      [-100, 48],
      [-35, 55],
      [-42, 22],
      [-108, 14],
    ]),
    district("ميناء الشمال", 68, [
      [-42, 22],
      [-35, 55],
      [30, 46],
      [36, 12],
      [-42, 22],
    ]),
    district("وادي الشرق", 31, [
      [36, 12],
      [30, 46],
      [95, 52],
      [102, 18],
      [36, 12],
    ]),
    district("الساحل الغربي", 54, [
      [-92, -22],
      [-108, 14],
      [-42, 22],
      [-30, -16],
      [-92, -22],
    ]),
    district("الأواسط", 77, [
      [-30, -16],
      [-42, 22],
      [36, 12],
      [24, -24],
      [-30, -16],
    ]),
    district("خليج الجنوب", 25, [
      [24, -24],
      [36, 12],
      [102, 18],
      [88, -18],
      [24, -24],
    ]),
  ],
};

const getSales = (feature: ChoroplethFeatureData) => feature.properties?.sales as number;

const getColor = (feature: ChoroplethFeatureData) => {
  const sales = getSales(feature);
  if (sales >= 60) return "var(--chart-scale-05)";
  if (sales >= 40) return "var(--chart-scale-04)";
  return "var(--chart-scale-02)";
};

export default function ChoroplethChartCustomGeojsonExample() {
  return (
    <ChoroplethChart data={districts} aria-label="المبيعات حسب المنطقة">
      <ChoroplethFeature getFeatureColor={getColor} strokeWidth={2} />
      <ChoroplethTooltip getFeatureValue={getSales} valueLabel="المبيعات" />
    </ChoroplethChart>
  );
}
