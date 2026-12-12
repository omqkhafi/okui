import {
  HeatmapCells,
  HeatmapChart,
  HeatmapSeparator,
  HeatmapXAxis,
  HeatmapYAxis,
} from "@/components/okui/heatmap-chart";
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

// A solid line between calendar quarters, each with its label.
// The top margin and startOffset give the quarter names a line of their own.
export default function HeatmapChartSeparatorSolidExample() {
  return (
    <HeatmapChart data={data} margin={{ top: 44 }} aria-label="Contributions by quarter">
      <HeatmapCells />
      <HeatmapSeparator
        groupBy="quarter"
        showLabels
        startOffset={18}
        labelClassName="text-black dark:text-white"
        stroke="var(--border)"
        strokeStyle="solid"
      />
      <HeatmapXAxis />
      <HeatmapYAxis />
      <HeatmapTooltip />
    </HeatmapChart>
  );
}
