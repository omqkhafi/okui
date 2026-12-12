import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethGraticule,
  ChoroplethTooltip,
} from "@/components/okui/choropleth-chart";
import { unBoundaries, useUnWorld } from "./un-world";

// لون واحد لكل الدول.
export default function ChoroplethChartSingleColorExample() {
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
      aria-label="خريطة العالم بالدول"
    >
      <ChoroplethGraticule />
      <ChoroplethFeature fill="var(--chart-3)" />
      {unBoundaries(world)}
      <ChoroplethTooltip />
    </ChoroplethChart>
  );
}
