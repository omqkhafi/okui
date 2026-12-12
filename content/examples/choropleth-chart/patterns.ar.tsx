import { geoCentroid } from "d3-geo";

import { PatternPreset } from "@/components/okui/chart-patterns";
import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethTooltip,
  type ChoroplethFeatureData,
} from "@/components/okui/choropleth-chart";
import { unBoundaries, useUnWorld } from "./un-world";

// لكل جزء من العالم نقش خاص، فلا يكون اللون العلامة الوحيدة.
const regions = {
  americas: { label: "الأمريكتان", preset: "diagonal-up", color: "var(--chart-scale-05)" },
  europe: { label: "أوروبا", preset: "dots", color: "var(--chart-2)" },
  asia: { label: "آسيا", preset: "grid", color: "var(--chart-scale-04)" },
  africa: { label: "أفريقيا", preset: "diagonal-down", color: "var(--muted-foreground)" },
  oceania: { label: "أوقيانوسيا", preset: "horizontal", color: "var(--chart-scale-03)" },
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

// نقش لكل جزء من العالم.
export default function ChoroplethChartPatternsExample() {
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
      margin={{ top: 8, end: 8, bottom: 40, start: 8 }}
      aria-label="الدول حسب أجزاء العالم"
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
      {unBoundaries(world)}
      <ChoroplethTooltip
        formatValue={(index) => regions[order[index]!].label}
        getFeatureValue={(feature) => order.indexOf(getRegion(feature))}
        valueLabel="الجزء من العالم"
      />
    </ChoroplethChart>
  );
}
