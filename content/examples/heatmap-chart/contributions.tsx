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
const data = Array.from({ length: 50 }, (_, week) => ({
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
  viaOpacity: 0.5,
  toOpacity: 0,
};

// Round days in calendar quarters, each name over its own faded line. The legend and the grid dim together.
export default function HeatmapChartContributionsExample() {
  return (
    <HeatmapInteractionProvider>
      <HeatmapInteractionBoundary>
        <div className="flex w-full flex-col items-stretch gap-2">
          <HeatmapChart
            data={data}
            gap={3}
            margin={{ top: 44 }}
            aria-label="Contributions over the year"
          >
            <HeatmapCells cornerRadius={999} inactiveOpacity={0.8} inactiveScale={0.94} />
            <HeatmapSeparator
              gradient={fade}
              groupBy="quarter"
              labelClassName="text-(color:--ok-series-3,var(--chart-label,var(--muted-foreground)))"
              showLabels
              spacing={20}
              startOffset={18}
            />
            <HeatmapXAxis />
            <HeatmapYAxis
              className="text-[10px] leading-none"
              labelFormat="initial"
              tickFilter="all"
            />
            <HeatmapTooltip />
          </HeatmapChart>
          <HeatmapLegend
            align="center"
            cornerRadius={999}
            gap={3}
            inactiveOpacity={0.8}
            inactiveScale={0.94}
          />
        </div>
      </HeatmapInteractionBoundary>
    </HeatmapInteractionProvider>
  );
}
