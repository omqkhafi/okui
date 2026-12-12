import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { Background } from "@/components/okui/chart-background";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 12 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 5 + index * 7)),
  visitors: Math.round(620 + 110 * Math.sin(index / 1.3) + index * 46),
}));

// A soft field of dots that fades at every edge, with a ring marker on every point.
export default function AreaChartDotMatrixExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <Background pattern="dots" opacity={0.85} fadeInlineLength={20} fadeBlockLength={33} />
      <Area
        dataKey="visitors"
        label="Visitors"
        fillOpacity={0.2}
        showMarkers
        markerSize={4}
        markerRing
      />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
