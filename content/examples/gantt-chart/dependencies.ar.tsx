"use client";

import * as React from "react";

import { ChartLegend, ChartLegendItem, ChartLegendLabel } from "@/components/okui/chart-legend";
import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid, GanttToday } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import type { GanttConnection } from "@/components/okui/gantt-chart-connect";
import { GanttDependencies } from "@/components/okui/gantt-chart-dependencies";
import {
  GanttLegendMarker,
  ganttLegendItems,
  type GanttConfig,
} from "@/components/okui/gantt-chart-fill";
import {
  GanttLabel,
  GanttLabelDescription,
  GanttLabels,
  GanttScaleToggle,
} from "@/components/okui/gantt-chart-labels";
import { GanttDeadline, GanttWeekends } from "@/components/okui/gantt-chart-overlays";
import { GanttTooltip } from "@/components/okui/gantt-chart-tooltip";
import { Segmented } from "@/components/okui/segmented";
import type {
  GanttDependency,
  GanttLinkCorner,
  GanttLinkCurve,
  GanttScaleName,
} from "@/lib/okui/gantt-chart-core";

const TODAY = new Date(2026, 11, 1);
const day = (offset: number) => new Date(2026, 11, 1 + offset);

const config: GanttConfig = {
  research: { label: "البحث", color: "var(--ok-series-3, var(--chart-3))" },
  design: { label: "التصميم", color: "var(--ok-series-2, var(--chart-2))" },
  build: { label: "البناء", color: "var(--ok-series-1, var(--chart-1))" },
  qa: { label: "الفحص", color: "var(--ok-series-4, var(--chart-4))" },
  launch: {
    label: "الإطلاق",
    gradient: {
      from: "var(--ok-series-4, var(--chart-4))",
      to: "var(--ok-series-5, var(--chart-5))",
    },
  },
};

type Dependency = string | GanttDependency;

function task(
  id: string,
  name: string,
  owner: string,
  kind: string,
  from: number,
  to: number,
  progress: number,
  dependencies?: Dependency[],
) {
  return {
    id,
    name,
    owner,
    segments: [{ kind, start: day(from), end: day(to) }],
    progress,
    dependencies,
  };
}

type Task = ReturnType<typeof task>;

const plan: Task[] = [
  task("discovery", "الاستكشاف", "البحث", "research", -3, 3, 1),
  task("wireframes", "المخططات الأولية", "التصميم", "design", 3, 8, 0.6, ["discovery"]),
  task("api", "واجهة الفوترة", "المنصة", "build", 4, 14, 0.25, [{ id: "discovery", type: "SS" }]),
  task("visual", "التصميم المرئي", "التصميم", "design", 8, 13, 0, ["wireframes"]),
  task("frontend", "الواجهة الأمامية", "الويب", "build", 14, 21, 0, ["api", "visual"]),
  task("docs", "التوثيق", "علاقات المطورين", "design", 12, 21, 0, [{ id: "api", type: "FF" }]),
  task("qa", "جولة الفحص", "الجودة", "qa", 21, 25, 0, ["frontend"]),
  task("launch", "الإطلاق", "التسويق", "launch", 25, 27, 0, ["qa"]),
];

const idOf = (dependency: Dependency) =>
  typeof dependency === "string" ? dependency : dependency.id;

function connect(tasks: Task[], { source, target }: GanttConnection): Task[] {
  return tasks.map((item) => {
    if (item.id !== target) return item;
    const dependencies = item.dependencies ?? [];
    if (dependencies.some((dependency) => idOf(dependency) === source)) return item;
    return { ...item, dependencies: [...dependencies, source] };
  });
}

function disconnect(tasks: Task[], { source, target }: GanttConnection): Task[] {
  return tasks.map((item) =>
    item.id === target
      ? { ...item, dependencies: item.dependencies?.filter((d) => idOf(d) !== source) }
      : item,
  );
}

const items = ganttLegendItems(config);

function Check() {
  return (
    <svg aria-hidden="true" className="size-3" fill="none" viewBox="0 0 12 12">
      <path
        d="M2.5 6.2 5 8.5l4.5-5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
    </svg>
  );
}

export default function GanttChartDependenciesExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  const [scale, setScale] = React.useState<GanttScaleName>("month");
  const [curve, setCurve] = React.useState<GanttLinkCurve>("step");
  const [corner, setCorner] = React.useState<GanttLinkCorner>("round");
  const [line, setLine] = React.useState<"solid" | "dashed">("dashed");
  const [marker, setMarker] = React.useState<"arrow" | "none">("arrow");
  const [tasks, setTasks] = React.useState(plan);

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <GanttScaleToggle value={scale} onValueChange={setScale} />
          <Segmented<GanttLinkCurve>
            aria-label="شكل الوصلة"
            onValueChange={(next) => next && setCurve(next)}
            options={[
              { value: "step", label: "مدرّج" },
              { value: "bump", label: "منحنٍ" },
            ]}
            size="sm"
            value={curve}
            variant="soft"
          />
          {curve === "step" ? (
            <Segmented<GanttLinkCorner>
              aria-label="الزوايا"
              onValueChange={(next) => next && setCorner(next)}
              options={[
                { value: "round", label: "مستديرة" },
                { value: "bevel", label: "مشطوفة" },
                { value: "miter", label: "حادة" },
              ]}
              size="sm"
              value={corner}
              variant="soft"
            />
          ) : null}
          <Segmented<"solid" | "dashed">
            aria-label="نمط الخط"
            onValueChange={(next) => next && setLine(next)}
            options={[
              { value: "solid", label: "متصل" },
              { value: "dashed", label: "متقطع" },
            ]}
            size="sm"
            value={line}
            variant="soft"
          />
          <Segmented<"arrow" | "none">
            aria-label="رؤوس الأسهم"
            onValueChange={(next) => next && setMarker(next)}
            options={[
              { value: "arrow", label: "بأسهم" },
              { value: "none", label: "بلا أسهم" },
            ]}
            size="sm"
            value={marker}
            variant="soft"
          />
        </div>
        <ChartLegend
          className="flex-row flex-wrap gap-0.5"
          hoveredIndex={hovered}
          items={items}
          onHoverChange={setHovered}
        >
          <ChartLegendItem className="flex items-center gap-1.5 px-1.5 py-1 text-[12px] text-muted-foreground">
            <GanttLegendMarker config={config} />
            <ChartLegendLabel className="text-[12px]" />
          </ChartLegendItem>
        </ChartLegend>
      </div>
      <GanttChart
        aria-label="خطة المشروع"
        barHeight={22}
        config={config}
        data={tasks}
        highlightedKind={hovered === null ? null : items[hovered]?.kind}
        onScaleChange={setScale}
        rowHeight={46}
        scale={scale}
        today={TODAY}
      >
        <GanttLabels<Task> title="المهمة" width={200}>
          {(row) => (
            <>
              <GanttLabel>{row.name}</GanttLabel>
              <GanttLabelDescription>{row.datum.owner}</GanttLabelDescription>
            </>
          )}
        </GanttLabels>
        <GanttAxis position="top" />
        <GanttToday />
        <GanttWeekends />
        <GanttGrid fadeVertical strokeDasharray="3 3" />
        <GanttDeadline date={day(22)} fillType="gradient" label="تجميد الشيفرة" />
        <GanttDependencies
          corner={corner}
          curve={curve}
          markerEnd={marker}
          onConnect={(link) => setTasks((all) => connect(all, link))}
          onDisconnect={(link) => setTasks((all) => disconnect(all, link))}
          strokeDasharray={line === "dashed" ? "4 4" : undefined}
        />
        <GanttBars
          radius={11}
          segmentLabel={(_, row) =>
            row.progress === 1 ? (
              <Check />
            ) : (
              <span className="font-medium tabular-nums">
                {row.progress ? `${Math.round(row.progress * 100)}%` : null}
              </span>
            )
          }
          startLabel={false}
          track={false}
        />
        <GanttAxis position="bottom" />
        <GanttTooltip />
      </GanttChart>
    </div>
  );
}
