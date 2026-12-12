import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid, GanttToday } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import type { GanttConfig } from "@/components/okui/gantt-chart-fill";
import { GanttLabels } from "@/components/okui/gantt-chart-labels";
import { GanttTooltip } from "@/components/okui/gantt-chart-tooltip";

const data = [
  {
    id: "relay",
    name: "Relay Systems",
    segments: [
      { kind: "trial", start: "2026-11-16", end: "2026-11-30" },
      { kind: "active", start: "2026-11-30", end: null }, // null = still running
    ],
  },
  { id: "coral", name: "Coral Labs", start: "2026-11-19", end: "2026-12-20" },
];

const config: GanttConfig = {
  trial: { label: "Trialing", pattern: "diagonal-up" },
  active: { label: "Active", color: "var(--ok-series-1, var(--chart-1))" },
};

export default function GanttChartUsageExample() {
  return (
    <GanttChart aria-label="Subscriptions" config={config} data={data} today="2026-12-01">
      <GanttLabels title="Customer" />
      <GanttAxis position="top" />
      <GanttToday />
      <GanttGrid />
      <GanttBars />
      <GanttAxis position="bottom" />
      <GanttTooltip />
    </GanttChart>
  );
}
