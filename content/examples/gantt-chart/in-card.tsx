import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid, GanttToday } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import { GanttHeader, GanttLabels, GanttScaleToggle } from "@/components/okui/gantt-chart-labels";
import { GanttTooltip } from "@/components/okui/gantt-chart-tooltip";

const data = [
  { id: "research", name: "Research", start: "2026-11-24", end: "2026-12-02", progress: 1 },
  { id: "design", name: "Design", start: "2026-12-02", end: "2026-12-10", progress: 0.4 },
  { id: "build", name: "Build", start: "2026-12-08", end: "2026-12-20" },
  { id: "launch", name: "Launch", start: "2026-12-20", end: "2026-12-23" },
];

// The toggle sits inside the chart, in GanttHeader, so the chart and its control share one card.
export default function GanttChartInCardExample() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Release plan</CardTitle>
        <CardDescription>Four stages before the December release.</CardDescription>
      </CardHeader>
      <CardContent>
        <GanttChart aria-label="Release plan" data={data} today="2026-12-01">
          <GanttHeader className="px-0 pt-0">
            <GanttScaleToggle />
          </GanttHeader>
          <GanttLabels title="Stage" width={120} />
          <GanttAxis position="top" />
          <GanttToday />
          <GanttGrid />
          <GanttBars />
          <GanttAxis position="bottom" />
          <GanttTooltip />
        </GanttChart>
      </CardContent>
    </Card>
  );
}
