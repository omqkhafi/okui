"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid, GanttToday } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import type { GanttConfig } from "@/components/okui/gantt-chart-fill";
import { GanttLabels, GanttScaleToggle } from "@/components/okui/gantt-chart-labels";
import { GanttTooltip } from "@/components/okui/gantt-chart-tooltip";
import type { GanttScaleName } from "@/lib/okui/gantt-chart-core";

const TODAY = new Date(2026, 11, 1);
const phase = (kind: string, from: number, to: number | null) => ({
  kind,
  start: new Date(2026, 11, 1 + from),
  end: to === null ? null : new Date(2026, 11, 1 + to),
});

const config: GanttConfig = {
  trial: { label: "تجريبي", pattern: "diagonal-up" },
  active: {
    label: "نشط",
    color: "color-mix(in oklab, var(--chart-foreground-muted) 38%, transparent)",
  },
  upgrade: {
    label: "مُرقّى",
    gradient: {
      from: "var(--ok-series-2, var(--chart-2))",
      to: "var(--ok-series-1, var(--chart-1))",
    },
  },
  scheduled: {
    label: "مجدول",
    stroke: "color-mix(in oklab, var(--chart-foreground-muted) 45%, transparent)",
    strokeStyle: "dashed",
  },
};

const data = [
  {
    id: "relay",
    name: "أنظمة المدار",
    segments: [phase("trial", -15, -1), phase("active", -1, null)],
  },
  {
    id: "coral",
    name: "مختبرات المرجان",
    segments: [phase("trial", -12, 2), phase("active", 2, null)],
  },
  {
    id: "solstice",
    name: "روبوتات الانقلاب",
    segments: [phase("trial", -10, 4), phase("active", 4, 19)],
  },
  {
    id: "obsidian",
    name: "استوديو السبج",
    segments: [phase("trial", -6, 15), phase("active", 15, null)],
  },
  {
    id: "mira",
    name: "ميرا للذكاء",
    segments: [phase("active", -27, 6), phase("upgrade", 6, null)],
  },
  { id: "lumen", name: "لومن للذكاء", segments: [phase("scheduled", 9, null)] },
];

export default function GanttChartControlledExample() {
  const [scale, setScale] = React.useState<GanttScaleName>("week");
  const [revealed, setRevealed] = React.useState(false);

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <GanttScaleToggle value={scale} onValueChange={setScale} />
          <Button
            className="h-7 rounded-full text-[12px]"
            onClick={() => setRevealed((value) => !value)}
            size="sm"
            variant="secondary"
          >
            {revealed ? "إخفاء الماضي" : "إظهار الماضي"}
          </Button>
        </div>
        <span className="text-[12px] text-muted-foreground tabular-nums">
          {scale === "week" ? "أسبوع" : "شهر"} · {revealed ? "الماضي ظاهر" : "من اليوم"}
        </span>
      </div>
      <GanttChart
        aria-label="اشتراكات يتحكم بها شريط أدوات"
        config={config}
        data={data}
        onRevealedChange={setRevealed}
        onScaleChange={setScale}
        revealed={revealed}
        scale={scale}
        today={TODAY}
      >
        <GanttLabels title="العميل" width={180} />
        <GanttAxis position="top" />
        <GanttToday />
        <GanttGrid />
        <GanttBars />
        <GanttAxis position="bottom" />
        <GanttTooltip />
      </GanttChart>
    </div>
  );
}
