"use client";

import * as React from "react";

import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid, GanttToday } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import type { GanttConnection } from "@/components/okui/gantt-chart-connect";
import { GanttDependencies } from "@/components/okui/gantt-chart-dependencies";
import type { GanttConfig } from "@/components/okui/gantt-chart-fill";
import {
  GanttLabel,
  GanttLabelDescription,
  GanttLabels,
  GanttScaleToggle,
} from "@/components/okui/gantt-chart-labels";
import { GanttWeekends } from "@/components/okui/gantt-chart-overlays";
import { GanttTooltip } from "@/components/okui/gantt-chart-tooltip";
import type { GanttDependency, GanttScaleName } from "@/lib/okui/gantt-chart-core";

const TODAY = new Date(2026, 11, 1);
const day = (offset: number) => new Date(2026, 11, 1 + offset);
const ROW_HEIGHT = 36;
const BODY_HEIGHT = 480;
const OVERSCAN = 8;
const TOTAL = 2000;

const config: GanttConfig = {
  research: { label: "Research", color: "var(--ok-series-3, var(--chart-3))" },
  design: { label: "Design", color: "var(--ok-series-2, var(--chart-2))" },
  build: { label: "Build", color: "var(--ok-series-1, var(--chart-1))" },
  qa: { label: "QA", color: "var(--ok-series-4, var(--chart-4))" },
  launch: {
    label: "Launch",
    gradient: {
      from: "var(--ok-series-4, var(--chart-4))",
      to: "var(--ok-series-5, var(--chart-5))",
    },
  },
};

const TEAMS = ["Platform", "Web", "Design", "Growth", "Payments", "Quality"];
const PROJECTS = [
  "Atlas",
  "Beacon",
  "Cobalt",
  "Delta",
  "Ember",
  "Falcon",
  "Granite",
  "Harbor",
  "Iris",
  "Juniper",
  "Kite",
  "Lumen",
  "Mosaic",
  "Nimbus",
  "Orbit",
  "Prism",
];
const STAGES = [
  ["Discovery", "research"],
  ["Wireframes", "design"],
  ["Visual design", "design"],
  ["API", "build"],
  ["Frontend", "build"],
  ["Integrations", "build"],
  ["QA pass", "qa"],
  ["Launch", "launch"],
] as const;

type Task = {
  id: string;
  name: string;
  owner: string;
  segments: { kind: string; start: Date; end: Date }[];
  progress: number;
  dependencies?: (string | GanttDependency)[];
};

// The same tasks on every render and on the server: the random numbers come from a fixed seed.
function buildTasks(): Task[] {
  let seed = 7;
  const random = () => ((seed = (16807 * seed) % 0x7fffffff) - 1) / 0x7ffffffe;
  const tasks: Task[] = [];

  for (let project = 0; tasks.length < TOTAL; project++) {
    const name = `${PROJECTS[project % PROJECTS.length]} ${Math.floor(project / PROJECTS.length) + 1}`;
    const owner = TEAMS[project % TEAMS.length] ?? "Platform";
    const first = -45 + (project % 12) * 20 + Math.floor(6 * random());
    const count = Math.min(TOTAL - tasks.length, 5 + Math.floor(4 * random()));
    const base = tasks.length;
    let previous: { id: string; from: number; to: number } | null = null;

    for (let step = 0; step < count; step++) {
      const [stage, kind] = STAGES[step === count - 1 ? 7 : Math.min(step, 6)] ?? STAGES[3];
      const length = kind === "launch" ? 2 : 3 + Math.floor(8 * random());
      // Some stages start together with the one before them instead of after it.
      const together: boolean = previous !== null && step > 1 && 0.25 > random();
      const lag = Math.floor(3 * random());
      const from: number = previous ? (together ? previous.from : previous.to) + lag : first;
      const to = from + length;
      const id = `t${base + step}`;
      tasks.push({
        id,
        name: `${name} · ${stage}`,
        owner,
        segments: [{ kind, start: day(from), end: day(to) }],
        progress: to <= 0 ? 1 : from >= 0 ? 0 : Math.round((-from / (to - from)) * 10) / 10,
        dependencies: previous
          ? [together ? { id: previous.id, type: "SS" } : previous.id]
          : undefined,
      });
      if (!(together && previous && previous.to > to)) previous = { id, from, to };
    }
  }
  return tasks;
}

const idOf = (dependency: string | GanttDependency) =>
  typeof dependency === "string" ? dependency : dependency.id;

function connect(tasks: Task[], { source, target }: GanttConnection): Task[] {
  return tasks.map((task) => {
    if (task.id !== target) return task;
    const dependencies = task.dependencies ?? [];
    if (dependencies.some((dependency) => idOf(dependency) === source)) return task;
    return { ...task, dependencies: [...dependencies, source] };
  });
}

function disconnect(tasks: Task[], { source, target }: GanttConnection): Task[] {
  return tasks.map((task) =>
    task.id === target
      ? { ...task, dependencies: task.dependencies?.filter((d) => idOf(d) !== source) }
      : task,
  );
}

// The rows in view, from the scroll position of the chart's body. A virtualizer such as TanStack
// Virtual does the same with the same ref.
function useRowsInView(ref: React.RefObject<HTMLDivElement | null>, count: number) {
  const visible = Math.ceil(BODY_HEIGHT / ROW_HEIGHT);
  const [first, setFirst] = React.useState(0);

  React.useEffect(() => {
    const body = ref.current;
    if (!body) return;
    const onScroll = () => setFirst(Math.floor(body.scrollTop / ROW_HEIGHT));
    body.addEventListener("scroll", onScroll, { passive: true });
    return () => body.removeEventListener("scroll", onScroll);
  }, [ref]);

  return {
    start: Math.max(0, first - OVERSCAN),
    end: Math.min(count, first + visible + OVERSCAN),
  };
}

export default function GanttChartLargeDataExample() {
  const [tasks, setTasks] = React.useState(buildTasks);
  const [scale, setScale] = React.useState<GanttScaleName>("month");
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const rowWindow = useRowsInView(bodyRef, tasks.length);

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <GanttScaleToggle value={scale} onValueChange={setScale} />
        <span className="text-[12px] text-muted-foreground tabular-nums">
          {tasks.length.toLocaleString("en-US")} rows · {rowWindow.end - rowWindow.start} rendered ·
          drag or swipe to pan
        </span>
      </div>
      <GanttChart
        aria-label="Two thousand tasks"
        barHeight={16}
        bodyHeight={BODY_HEIGHT}
        bodyRef={bodyRef}
        config={config}
        data={tasks}
        onScaleChange={setScale}
        rowHeight={ROW_HEIGHT}
        rowWindow={rowWindow}
        scale={scale}
        today={TODAY}
      >
        <GanttLabels<Task> title="Task" width={180}>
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
        <GanttGrid fadeVertical />
        <GanttDependencies
          onConnect={(link) => setTasks((all) => connect(all, link))}
          onDisconnect={(link) => setTasks((all) => disconnect(all, link))}
        />
        <GanttBars startLabel={false} />
        <GanttAxis position="bottom" />
        <GanttTooltip animate={false} showBubble={false} />
      </GanttChart>
    </div>
  );
}
