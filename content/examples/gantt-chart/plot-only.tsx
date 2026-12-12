import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import type { GanttConfig } from "@/components/okui/gantt-chart-fill";
import { GanttTooltip } from "@/components/okui/gantt-chart-tooltip";

const phase = (kind: string, from: number, to: number) => ({
  kind,
  start: new Date(2026, 11, 1 + from),
  end: new Date(2026, 11, 1 + to),
});

const config: GanttConfig = {
  confirmed: { label: "Confirmed", color: "var(--ok-series-1, var(--chart-1))" },
  tentative: {
    label: "Tentative",
    pattern: "diagonal-down",
    patternColor: "var(--ok-series-1, var(--chart-1))",
    stroke: "color-mix(in oklab, var(--ok-series-1, var(--chart-1)) 60%, transparent)",
    strokeStyle: "dashed",
  },
  freeze: {
    label: "Code freeze",
    pattern: "dots",
    patternColor: "var(--ok-series-5, var(--chart-5))",
    color: "var(--ok-series-5, var(--chart-5))",
  },
};

const data = [
  { id: "s1", name: "Ana", segments: [phase("confirmed", 0, 5), phase("tentative", 14, 19)] },
  { id: "s2", name: "Bo", segments: [phase("confirmed", 5, 10), phase("confirmed", 21, 26)] },
  { id: "s3", name: "Chen", segments: [phase("tentative", 2, 7), phase("confirmed", 10, 14)] },
  { id: "s4", name: "Dee", segments: [phase("confirmed", 14, 21)] },
  { id: "s5", name: "Release", segments: [phase("freeze", 9, 12), phase("freeze", 23, 26)] },
];

// No labels column: each bar carries its row's name, and the axis lights the hovered day.
export default function GanttChartPlotOnlyExample() {
  return (
    <GanttChart
      aria-label="Team schedule"
      config={config}
      data={data}
      defaultScale="month"
      today={new Date(2026, 11, 1)}
    >
      <GanttGrid />
      <GanttBars segmentLabel={(_, row) => row.name} startLabel={false} />
      <GanttAxis position="bottom" />
      <GanttTooltip showDatePill={false} />
    </GanttChart>
  );
}
