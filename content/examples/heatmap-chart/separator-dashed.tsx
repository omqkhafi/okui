import {
  HeatmapCells,
  HeatmapChart,
  HeatmapInteractionBoundary,
  HeatmapInteractionProvider,
  HeatmapSeparator,
  HeatmapXAxis,
} from "@/components/okui/heatmap-chart";
import { HeatmapLegend } from "@/components/okui/heatmap-chart-legend";
import { HeatmapTooltip } from "@/components/okui/heatmap-chart-tooltip";

// Six months of week columns, Sunday first. Stand in your own data here.
const data = Array.from({ length: 26 }, (_, week) => ({
  bin: week,
  bins: Array.from({ length: 7 }, (_, day) => {
    const noise = Math.abs(Math.sin((week * 7 + day + 1) * 12.9898) * 43758.5453) % 1;
    const count = noise < 0.35 ? 0 : Math.ceil((noise - 0.35) * 6);
    return { bin: day, count, date: new Date(2026, 0, 4 + week * 7 + day) };
  }),
}));

const fade = {
  from: "var(--muted-foreground)",
  via: "var(--muted-foreground)",
  to: "var(--muted-foreground)",
  fromOpacity: 0,
  viaOpacity: 0.7,
  toOpacity: 0,
};

// Dashed lines that fade at both ends, and no weekday names.
export default function HeatmapChartSeparatorDashedExample() {
  return (
    <HeatmapInteractionProvider>
      <HeatmapInteractionBoundary>
        <div className="flex w-full flex-col items-stretch gap-3">
          <HeatmapChart
            data={data}
            gap={3}
            margin={{ top: 44, start: 16 }}
            aria-label="Contributions by quarter"
          >
            <HeatmapCells />
            <HeatmapSeparator
              gradient={fade}
              groupBy="quarter"
              showLabels
              spacing={12}
              startOffset={18}
              strokeDasharray="3,5"
              strokeStyle="dashed"
            />
            <HeatmapXAxis />
            <HeatmapTooltip />
          </HeatmapChart>
          <HeatmapLegend align="center" gap={3} />
        </div>
      </HeatmapInteractionBoundary>
    </HeatmapInteractionProvider>
  );
}
