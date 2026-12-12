import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid, GanttToday } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import { GanttHeader, GanttLabels, GanttScaleToggle } from "@/components/okui/gantt-chart-labels";
import { GanttTooltip } from "@/components/okui/gantt-chart-tooltip";

const data = [
  { id: "research", name: "البحث", start: "2026-11-24", end: "2026-12-02", progress: 1 },
  { id: "design", name: "التصميم", start: "2026-12-02", end: "2026-12-10", progress: 0.4 },
  { id: "build", name: "البناء", start: "2026-12-08", end: "2026-12-20" },
  { id: "launch", name: "الإطلاق", start: "2026-12-20", end: "2026-12-23" },
];

// المبدّل داخل المخطط في GanttHeader، فيتشارك المخطط وأداة تحكمه بطاقة واحدة.
export default function GanttChartInCardExample() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>خطة الإصدار</CardTitle>
        <CardDescription>أربع مراحل قبل إصدار ديسمبر.</CardDescription>
      </CardHeader>
      <CardContent>
        <GanttChart aria-label="خطة الإصدار" data={data} today="2026-12-01">
          <GanttHeader className="px-0 pt-0">
            <GanttScaleToggle />
          </GanttHeader>
          <GanttLabels title="المرحلة" width={120} />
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
