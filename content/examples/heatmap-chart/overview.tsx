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

// Fifty weeks of counts from Sunday 28 December 2025: seven digits a week, from Sunday to Saturday.
const levels = [
  "0000000000000000000001212413000000000000000312120312121002124100124130",
  "0000010000000000000000212110212413100000000013120013121100000000121130",
  "0000000041312100000000000000012114012113000000000013121013121240000140",
  "0000000000000041312120000000002124002114130000000013121003121210121241",
  "0000000000000001413121312000000000002124102124131004131004131200000000",
].join("");

const data = Array.from({ length: levels.length / 7 }, (_, week) => ({
  bin: week,
  bins: Array.from({ length: 7 }, (_, day) => ({
    bin: day,
    count: Number(levels[week * 7 + day]),
    date: new Date(2025, 11, 28 + week * 7 + day),
  })),
}));

// Point at a day, or at a level of the legend, to let the rest step back.
export default function HeatmapChartOverviewExample() {
  return (
    <HeatmapInteractionProvider>
      <HeatmapInteractionBoundary>
        <div className="flex w-full flex-col items-stretch gap-3">
          <HeatmapChart data={data} layout="fluid" aria-label="Contributions over the year">
            <HeatmapCells />
            <HeatmapXAxis />
            <HeatmapYAxis />
            <HeatmapTooltip />
          </HeatmapChart>
          <HeatmapLegend />
        </div>
      </HeatmapInteractionBoundary>
    </HeatmapInteractionProvider>
  );
}
