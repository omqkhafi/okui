"use client";

import { DitherPattern } from "@/components/okui/chart-dither";
import {
  HEATMAP_DEFAULT_LEVEL_STYLES,
  HeatmapCells,
  HeatmapChart,
  HeatmapXAxis,
  HeatmapYAxis,
  type HeatmapLevelStyles,
} from "@/components/okui/heatmap-chart";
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

// The share of each cell that is inked, for levels 1 to 4.
const tones = [0.25, 0.5, 0.75, 1];

const levelStyles: HeatmapLevelStyles = [
  HEATMAP_DEFAULT_LEVEL_STYLES[0]!,
  { color: "url(#heatmap-chart-dither-0)" },
  { color: "url(#heatmap-chart-dither-1)" },
  { color: "url(#heatmap-chart-dither-2)" },
  { color: "url(#heatmap-chart-dither-3)" },
];

// The levels as flat dithers of one color, like a one-ink print. A legend swatch cannot paint a `url(#id)`, so there is none.
export default function HeatmapChartDitherExample() {
  return (
    <HeatmapChart
      data={data}
      gap={3}
      levelStyles={levelStyles}
      aria-label="Contributions as dithered tones"
    >
      {tones.map((tone, index) => (
        <DitherPattern
          cell={2}
          color="var(--chart-scale-05)"
          from={tone}
          id={`heatmap-chart-dither-${index}`}
          key={tone}
          kind="flat"
          matrix={4}
        />
      ))}
      <HeatmapCells cornerRadius={2} />
      <HeatmapXAxis />
      <HeatmapYAxis />
      <HeatmapTooltip />
    </HeatmapChart>
  );
}
