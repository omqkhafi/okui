import {
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethTooltip,
  ChoroplethZoomControls,
} from "@/components/okui/choropleth-chart";
import { unBoundaries, useUnWorld } from "./un-world";

// اسحب أو مرّر أو قرّب بإصبعين لتحريك الخريطة، أو استخدم الزرين.
export default function ChoroplethChartOverviewExample() {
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
    <ChoroplethChart data={world.countries} zoomEnabled aria-label="خريطة العالم بالدول">
      <ChoroplethFeature fill="var(--chart-3)" />
      {unBoundaries(world)}
      <ChoroplethTooltip />
      <ChoroplethZoomControls />
    </ChoroplethChart>
  );
}
