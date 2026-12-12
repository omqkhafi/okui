"use client";

import * as React from "react";

import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid, GanttToday } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import type { GanttConfig } from "@/components/okui/gantt-chart-fill";
import {
  GanttLabel,
  GanttLabelDescription,
  GanttLabels,
  GanttScaleToggle,
} from "@/components/okui/gantt-chart-labels";
import { GanttTooltip } from "@/components/okui/gantt-chart-tooltip";
import type { GanttScaleName } from "@/lib/okui/gantt-chart-core";

const TODAY = new Date(2026, 11, 1);
const phase = (kind: string, from: number, to: number | null) => ({
  kind,
  start: new Date(2026, 11, 1 + from),
  end: to === null ? null : new Date(2026, 11, 1 + to),
});

const config: GanttConfig = {
  design: {
    label: "التصميم",
    gradient: {
      from: "var(--ok-series-3, var(--chart-3))",
      to: "var(--ok-series-2, var(--chart-2))",
    },
  },
  build: {
    label: "البناء",
    gradient: {
      from: "var(--ok-series-1, var(--chart-1))",
      to: "var(--ok-series-2, var(--chart-2))",
    },
  },
  launch: {
    label: "الإطلاق",
    gradient: {
      from: "var(--ok-series-4, var(--chart-4))",
      to: "var(--ok-series-5, var(--chart-5))",
    },
  },
};

const data = [
  {
    id: "r1",
    name: "الفوترة 2",
    owner: "المدفوعات",
    segments: [phase("design", -20, -6), phase("build", -6, 12), phase("launch", 12, 16)],
  },
  {
    id: "r2",
    name: "تنبيهات الاستخدام",
    owner: "النمو",
    segments: [phase("design", -8, 2), phase("build", 2, 20)],
  },
  {
    id: "r3",
    name: "الدخول الموحد",
    owner: "المنصة",
    segments: [phase("build", -25, 3), phase("launch", 3, 7)],
  },
  {
    id: "r4",
    name: "تطبيق الجوال",
    owner: "الجوال",
    segments: [phase("design", 4, 18), phase("build", 18, null)],
  },
  { id: "r5", name: "سجل التدقيق", owner: "المنصة", segments: [phase("build", -14, 9)] },
  {
    id: "r6",
    name: "تهيئة المستخدمين",
    owner: "النمو",
    segments: [phase("design", -3, 8), phase("build", 8, 24)],
  },
];

type Project = (typeof data)[number];

export default function GanttChartBarFillsExample() {
  const [scale, setScale] = React.useState<GanttScaleName>("month");

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <GanttScaleToggle value={scale} onValueChange={setScale} />
      </div>
      <GanttChart
        aria-label="خريطة الطريق"
        barHeight={22}
        config={config}
        data={data}
        defaultRevealed
        onScaleChange={setScale}
        rowHeight={48}
        scale={scale}
        today={TODAY}
      >
        <GanttLabels<Project> title="المشروع" width={200}>
          {(row) => (
            <>
              <GanttLabel>{row.name}</GanttLabel>
              <GanttLabelDescription>{row.datum.owner}</GanttLabelDescription>
            </>
          )}
        </GanttLabels>
        <GanttAxis position="top" />
        <GanttToday />
        <GanttGrid />
        <GanttBars radius={11} startLabel={false} track={false} />
        <GanttAxis position="bottom" />
        <GanttTooltip />
      </GanttChart>
    </div>
  );
}
