"use client";

import * as React from "react";

import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import { GanttLabels } from "@/components/okui/gantt-chart-labels";
import type { GanttSelection } from "@/lib/okui/gantt-chart-core";

const data = [
  { id: "research", name: "البحث", start: "2026-11-24", end: "2026-12-02" },
  { id: "design", name: "التصميم", start: "2026-12-02", end: "2026-12-10" },
  { id: "build", name: "البناء", start: "2026-12-08", end: "2026-12-20" },
];

// انقر شريطًا، أو ركّز على الرسم وتنقّل بمفاتيح الأسهم ثم اضغط Enter.
export default function GanttChartSelectionExample() {
  const [selected, setSelected] = React.useState<GanttSelection | null>(null);
  const row = data.find((item) => item.id === selected?.rowId);

  return (
    <div className="flex w-full flex-col gap-2">
      <GanttChart
        aria-label="المراحل"
        data={data}
        onSelectedChange={setSelected}
        selected={selected}
        today="2026-12-01"
      >
        <GanttLabels title="المرحلة" width={120} />
        <GanttAxis position="top" />
        <GanttGrid />
        <GanttBars />
      </GanttChart>
      <p className="text-sm text-muted-foreground">
        {row ? `المحدد: ${row.name}` : "لا يوجد شريط محدد."}
      </p>
    </div>
  );
}
