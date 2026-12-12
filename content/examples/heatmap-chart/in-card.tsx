import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  HeatmapCells,
  HeatmapChart,
  HeatmapInteractionBoundary,
  HeatmapInteractionProvider,
  HeatmapXAxis,
  HeatmapYAxis,
} from "@/components/okui/heatmap-chart";
import { HeatmapLegend } from "@/components/okui/heatmap-chart-legend";
import { HeatmapTooltip } from "@/components/okui/heatmap-chart-tooltip";

// A year of week columns, Sunday first. Stand in your own data here.
const data = Array.from({ length: 52 }, (_, week) => ({
  bin: week,
  bins: Array.from({ length: 7 }, (_, day) => {
    const noise = Math.abs(Math.sin((week * 7 + day + 1) * 12.9898) * 43758.5453) % 1;
    const count = noise < 0.35 ? 0 : Math.ceil((noise - 0.35) * 6);
    return { bin: day, count, date: new Date(2026, 0, 4 + week * 7 + day) };
  }),
}));

// The chart has no background of its own, so it takes the card’s.
export default function HeatmapChartInCardExample() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Activity</CardTitle>
        <CardDescription>Contributions in 2026</CardDescription>
      </CardHeader>
      <CardContent>
        <HeatmapInteractionProvider>
          <HeatmapInteractionBoundary>
            <div className="flex w-full flex-col items-stretch gap-3">
              <HeatmapChart data={data} aria-label="Contributions over the year">
                <HeatmapCells />
                <HeatmapXAxis />
                <HeatmapYAxis />
                <HeatmapTooltip />
              </HeatmapChart>
              <HeatmapLegend />
            </div>
          </HeatmapInteractionBoundary>
        </HeatmapInteractionProvider>
      </CardContent>
    </Card>
  );
}
