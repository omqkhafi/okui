import {
  HeatmapCells,
  HeatmapChart,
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

// Your own line under the date, and a day that grows as you point at it.
export default function HeatmapChartTooltipExample() {
  return (
    <HeatmapChart data={data} aria-label="Commits over the year">
      <HeatmapCells inactiveOpacity={0.5} activeScale={1.25} />
      <HeatmapXAxis />
      <HeatmapYAxis />
      <HeatmapTooltip formatLabel={(count) => (count === 0 ? "A quiet day" : `${count} commits`)} />
    </HeatmapChart>
  );
}
