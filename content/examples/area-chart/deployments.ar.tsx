"use client";

import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartPortal, ChartTooltip, Grid, XAxis, YAxis, useChart } from "@/components/okui/chart";
import { ChartCallout } from "@/components/okui/chart-annotations";

// Three years of deployments, in millions: slow for two, then taking off.
const months = Array.from({ length: 36 }, (_, index) => {
  const slow = 8 + index * 1.4 + 20 * (index / 24) ** 3;
  const surge = 61.6 + 338.4 * ((index - 24) / 11) ** 1.35 + 9 * Math.sin(index * 2.2);
  return {
    date: new Date(Date.UTC(2023, 11 + index, 1)),
    deployments: Math.round(
      index <= 24 || index === 35 ? Math.min(400, index <= 24 ? slow : surge) : surge,
    ),
  };
});

const millions = (value: number) => (value === 0 ? "" : `${Math.round(value)} م`);
const monthYear = new Intl.DateTimeFormat("ar", {
  month: "short",
  year: "numeric",
  numberingSystem: "latn",
  timeZone: "UTC",
});
const shortMonth = new Intl.DateTimeFormat("ar", { month: "short", timeZone: "UTC" });
const yearOf = (date: Date) => String(date.getUTCFullYear()).slice(2);

const first = months[0]!;
const last = months.at(-1)!;
const december = months.find((row) => row.date.getTime() === Date.UTC(2025, 11, 1))!;
const january = new Date(Date.UTC(2026, 0, 1));

// A dashed rule with a label, for the start of a year.
function DateRule({ date, label }: { date: Date; label: string }) {
  const { xScale, innerHeight, ready, rtl } = useChart();
  if (!ready || !xScale) return null;
  const x = xScale(date as never);
  return (
    <ChartPortal slot="overlay">
      <g aria-hidden="true" className="text-[11px] ltr:font-mono" pointerEvents="none">
        <line
          x1={x}
          x2={x}
          y1={0}
          y2={innerHeight}
          className="stroke-foreground/50"
          strokeDasharray="2 3"
        />
        <text
          x={rtl ? x + 6 : x - 6}
          y={-8}
          textAnchor="end"
          direction={rtl ? "rtl" : "ltr"}
          className="fill-muted-foreground"
        >
          {label}
        </text>
      </g>
    </ChartPortal>
  );
}

// A figure over a dithered area: the card is always dark, and two callouts name the turning points.
export default function AreaChartDeploymentsExample() {
  return (
    <div className="dark flex w-full flex-col gap-6 rounded-(--ok-radius-surface-lg) border border-border bg-background px-6 pt-6 pb-4 text-foreground">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs ltr:font-mono ltr:tracking-wider text-muted-foreground uppercase">
          عمليات النشر الشهرية
        </span>
        <span className="text-4xl font-semibold tracking-tight tabular-nums">
          {millions(last.deployments)}
        </span>
        <span className="text-xs text-muted-foreground ltr:font-mono">
          {monthYear.format(first.date)} إلى {monthYear.format(last.date)} ·{" "}
          {(last.deployments / december.deployments).toFixed(1)}× منذ{" "}
          {monthYear.format(december.date)}
        </span>
      </div>
      <AreaChart
        aspectRatio={2.2}
        data={months}
        margin={{ top: 28, end: 12, bottom: 4, start: 4 }}
        aria-label="عمليات النشر الشهرية"
      >
        <Grid numTicksRows={4} strokeDasharray="1 4" />
        <Area
          dataKey="deployments"
          label="النشر"
          color="var(--foreground)"
          dither={{ cell: 3, tint: 0.06 }}
          strokeWidth={2}
        />
        <DateRule date={january} label="يناير 2026" />
        <ChartCallout
          dataKey="deployments"
          x={december.date}
          label={`${monthYear.format(december.date)} · ${millions(december.deployments)}`}
        />
        <ChartCallout
          dataKey="deployments"
          x={last.date}
          direction="start"
          filled
          label={millions(last.deployments)}
        />
        <YAxis format={millions} numTicks={5} />
        <XAxis
          labels={months.map((row) => `${shortMonth.format(row.date)} '${yearOf(row.date)}`)}
        />
        <ChartTooltip
          rows={(point) => [
            {
              color: "var(--foreground)",
              label: "النشر",
              value: `${Number(point.datum.deployments).toFixed(0)} م`,
            },
          ]}
        />
      </AreaChart>
    </div>
  );
}
