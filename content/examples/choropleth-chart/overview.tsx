import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethTooltip,
  ChoroplethZoomControls,
} from "@/components/okui/choropleth-chart";
import { unBoundaries, useUnWorld } from "./un-world";

// Drag, scroll or pinch to move the map, or use the two buttons.
export default function ChoroplethChartOverviewExample() {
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
    <ChoroplethChart data={world.countries} zoomEnabled aria-label="World map of countries">
      <ChoroplethFeature fill="var(--chart-3)" />
      {unBoundaries(world)}
      <ChoroplethTooltip />
      <ChoroplethZoomControls />
    </ChoroplethChart>
  );
}
