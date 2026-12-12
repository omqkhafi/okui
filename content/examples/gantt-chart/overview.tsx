"use client";

import * as React from "react";

import { ChartLegend, ChartLegendItem, ChartLegendLabel } from "@/components/okui/chart-legend";
import { GanttChart } from "@/components/okui/gantt-chart";
import { GanttAxis, GanttGrid, GanttToday } from "@/components/okui/gantt-chart-axis";
import { GanttBars } from "@/components/okui/gantt-chart-bars";
import {
  GanttLegendMarker,
  ganttKind,
  ganttKindColor,
  ganttLegendItems,
  type GanttConfig,
} from "@/components/okui/gantt-chart-fill";
import {
  GanttLabel,
  GanttLabelDescription,
  GanttLabels,
  GanttScaleToggle,
} from "@/components/okui/gantt-chart-labels";
import { GanttTooltip, GanttTooltipHeader } from "@/components/okui/gantt-chart-tooltip";
import type { GanttScaleName } from "@/lib/okui/gantt-chart-core";

const TODAY = new Date(2026, 11, 1);
// A day relative to TODAY.
const day = (offset: number) => new Date(2026, 11, 1 + offset);
const phase = (kind: string, from: number, to: number | null) => ({
  kind,
  start: day(from),
  end: to === null ? null : day(to),
});

const config: GanttConfig = {
  trial: { label: "Trialing", pattern: "diagonal-up" },
  active: {
    label: "Active",
    color: "color-mix(in oklab, var(--chart-foreground-muted) 38%, transparent)",
  },
  upgrade: {
    label: "Upgraded",
    gradient: {
      from: "var(--ok-series-2, var(--chart-2))",
      to: "var(--ok-series-1, var(--chart-1))",
    },
  },
  paused: { label: "Paused", color: "oklch(0.769 0.188 70.08 / 0.8)" },
  pastDue: { label: "Past due", color: "oklch(0.637 0.237 25.331 / 0.8)" },
  scheduled: {
    label: "Scheduled",
    stroke: "color-mix(in oklab, var(--chart-foreground-muted) 45%, transparent)",
    strokeStyle: "dashed",
  },
};

function customer(
  id: string,
  name: string,
  plan: string,
  price: number,
  segments: ReturnType<typeof phase>[],
  endsAt?: number,
  interval: "month" | "year" = "month",
) {
  return {
    id,
    name,
    plan,
    price,
    mrr: interval === "year" ? Math.round(price / 12) : price,
    interval,
    segments,
    endsAt: endsAt === undefined ? undefined : day(endsAt),
  };
}

type Customer = ReturnType<typeof customer>;

const data: Customer[] = [
  customer("relay", "Relay Systems", "Hobby", 9, [
    phase("trial", -15, -1),
    phase("active", -1, null),
  ]),
  customer("coral", "Coral Labs", "Team", 49, [phase("trial", -12, 2), phase("active", 2, null)]),
  customer(
    "solstice",
    "Solstice Robotics",
    "Hobby",
    9,
    [phase("trial", -10, 4), phase("active", 4, 19)],
    19,
  ),
  customer("obsidian", "Obsidian Studio", "Pro", 29, [
    phase("trial", -6, 15),
    phase("active", 15, null),
  ]),
  customer("mira", "Mira AI", "Hobby → Pro", 29, [
    phase("active", -27, 6),
    phase("upgrade", 6, null),
  ]),
  customer("lumen", "Lumen AI", "Team", 49, [phase("scheduled", 9, null)]),
  customer(
    "halcyon",
    "Halcyon Works",
    "Pro Yearly",
    290,
    [phase("active", -40, null)],
    undefined,
    "year",
  ),
  customer("brightline", "Brightline Studio", "Team", 49, [phase("active", -18, 6)], 6),
  customer(
    "vertex",
    "Vertex Studio",
    "Hobby",
    9,
    [phase("active", -50, -6), phase("pastDue", -6, 8)],
    8,
  ),
  customer("atlas", "Atlas Robotics", "Pro", 29, [
    phase("active", -22, 10),
    phase("paused", 10, 20),
    phase("active", 20, null),
  ]),
  customer("kestrel", "Kestrel Labs", "Team", 49, [
    phase("trial", 3, 17),
    phase("active", 17, null),
  ]),
  customer("tandem", "Tandem Cloud", "Team", 49, [phase("active", -29, -8)], -8),
  customer("orbit", "Orbit Health", "Hobby", 9, [
    phase("active", -70, -9),
    phase("pastDue", -9, null),
  ]),
  customer(
    "quartz",
    "Quartz Systems",
    "Pro",
    29,
    [phase("trial", -24, -14), phase("active", -14, 23)],
    23,
  ),
  customer("pyon", "Pyon Analytics", "Hobby", 9, [phase("active", -69, -39)], -39),
];

const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

// The twelve renewals after a customer's first day, drawn as notches in its bars.
function renewals({ segments, interval }: Customer): Date[] {
  const start = segments[0]?.start;
  if (!start) return [];
  return Array.from({ length: 12 }, (_, index) =>
    interval === "year"
      ? new Date(start.getFullYear() + index + 1, start.getMonth(), start.getDate())
      : new Date(start.getFullYear(), start.getMonth() + index + 1, start.getDate()),
  );
}

const items = ganttLegendItems(config);

export default function GanttChartOverviewExample() {
  const [scale, setScale] = React.useState<GanttScaleName>("month");
  const [hovered, setHovered] = React.useState<number | null>(null);

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <GanttScaleToggle value={scale} onValueChange={setScale} />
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
        aria-label="Subscriptions by customer"
        config={config}
        data={data}
        highlightedKind={hovered === null ? null : items[hovered]?.kind}
        onScaleChange={setScale}
        scale={scale}
        today={TODAY}
      >
        <GanttLabels<Customer> title="Customer">
          {(row) => (
            <>
              <GanttLabel>{row.name}</GanttLabel>
              <GanttLabelDescription>
                {row.datum.plan} · ${row.datum.price}
                <span>/{row.datum.interval}</span>
              </GanttLabelDescription>
            </>
          )}
        </GanttLabels>
        <GanttAxis position="top" />
        <GanttToday />
        <GanttGrid />
        <GanttBars<Customer>
          endLabel={({ datum }) =>
            datum.endsAt
              ? `${datum.endsAt < TODAY ? "Ended" : "Ends"} ${date.format(datum.endsAt)}`
              : null
          }
          notches={({ datum }) => renewals(datum)}
          segmentLabel={(segment) =>
            segment.kind === "scheduled" ? `Starts ${date.format(segment.start)}` : null
          }
        />
        <GanttAxis position="bottom" />
        <GanttTooltip<Customer>
          content={({ row, segment, date: hoveredDay }) => {
            const look = segment ? ganttKind(config, segment.kind) : undefined;
            const paying = segment && segment.kind !== "trial" && segment.kind !== "scheduled";
            return (
              <div className="min-w-[200px]">
                <GanttTooltipHeader>
                  <div className="flex items-baseline justify-between gap-4">
                    <span>{row.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {row.datum.plan}
                    </span>
                  </div>
                </GanttTooltipHeader>
                <div className="space-y-2 px-3.5 py-3 text-sm">
                  <div className="flex items-center justify-between gap-6">
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        className="size-2 rounded-full"
                        style={{
                          backgroundColor: look ? ganttKindColor(look) : "var(--border)",
                        }}
                      />
                      {look?.label ?? "Not active"}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {date.format(hoveredDay)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-6">
                    <span className="ps-4 text-muted-foreground">MRR</span>
                    <span className="font-medium tabular-nums">${paying ? row.datum.mrr : 0}</span>
                  </div>
                </div>
              </div>
            );
          }}
        />
      </GanttChart>
    </div>
  );
}
