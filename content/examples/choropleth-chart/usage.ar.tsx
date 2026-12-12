import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethGraticule,
  ChoroplethTooltip,
} from "@/components/okui/choropleth-chart";
import { unBoundaries, useUnWorld } from "./un-world";

// الخريطة وخطوط الطول والعرض وتلميح.
export default function ChoroplethChartUsageExample() {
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
    <ChoroplethChart data={world.countries} aspectRatio="16 / 9" aria-label="خريطة العالم بالدول">
      <ChoroplethGraticule />
      <ChoroplethFeature fill="var(--chart-scale-03)" />
      {unBoundaries(world)}
      <ChoroplethTooltip />
    </ChoroplethChart>
  );
}
