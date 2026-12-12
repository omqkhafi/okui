import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethGraticule,
  ChoroplethTooltip,
} from "@/components/okui/choropleth-chart";
import { unBoundaries, useUnWorld } from "./un-world";

// The map, its lines of longitude and latitude, and a tooltip.
export default function ChoroplethChartUsageExample() {
  const world = useUnWorld();
  if (!world) {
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
      data={world.countries}
      aspectRatio="16 / 9"
      aria-label="World map of countries"
    >
      <ChoroplethGraticule />
      <ChoroplethFeature fill="var(--chart-scale-03)" />
      {unBoundaries(world)}
      <ChoroplethTooltip />
    </ChoroplethChart>
  );
}
