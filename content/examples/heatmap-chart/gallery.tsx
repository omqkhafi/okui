import {
  HeatmapCells,
  HeatmapChart,
  HeatmapInteractionBoundary,
  HeatmapInteractionProvider,
  HeatmapSeparator,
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

const levelStyles = [
  { color: "var(--chart-scale-01)", fillMode: "solid" },
  { color: "var(--chart-scale-02)", fillMode: "pattern", pattern: "dots" },
  { color: "var(--chart-scale-03)", fillMode: "pattern", pattern: "diagonal-up" },
  { color: "var(--chart-scale-04)", fillMode: "pattern", pattern: "grid" },
  { color: "var(--chart-scale-05)", fillMode: "solid" },
] as const;

// Above, a pattern for each level. Below, round cells in groups of thirteen weeks.
export default function HeatmapChartGalleryExample() {
  return (
    <div className="flex w-full flex-col gap-8">
      <HeatmapInteractionProvider>
        <HeatmapInteractionBoundary>
          <div className="flex w-full flex-col items-stretch gap-3">
            <HeatmapChart
              data={data}
              levelStyles={levelStyles}
              aria-label="Contributions drawn in patterns"
            >
              <HeatmapCells cornerRadius={3} />
              <HeatmapXAxis />
              <HeatmapYAxis />
              <HeatmapTooltip />
            </HeatmapChart>
            <HeatmapLegend levelStyles={levelStyles} />
          </div>
        </HeatmapInteractionBoundary>
      </HeatmapInteractionProvider>
      <div className="overflow-x-auto">
        <HeatmapChart
          data={data}
          binSize={10}
          gap={3}
          aria-label="Contributions in groups of thirteen weeks"
        >
          <HeatmapCells cornerRadius={5} />
          <HeatmapSeparator every={13} spacing={8} stroke="transparent" />
          <HeatmapXAxis />
          <HeatmapTooltip />
        </HeatmapChart>
      </div>
    </div>
  );
}
