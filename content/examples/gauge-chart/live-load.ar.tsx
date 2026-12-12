"use client";

import * as React from "react";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Gauge } from "@/components/okui/gauge-chart";

function GaugeCard({
  title,
  meta,
  stats,
  children,
}: {
  title: string;
  meta: string;
  stats: { label: string; value: string }[];
  children: React.ReactNode;
}) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction className="text-xs text-muted-foreground">{meta}</CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="mx-auto w-full max-w-[280px]">{children}</div>
        <dl className="grid grid-cols-3 gap-2 border-t border-border pt-3">
          {stats.map((stat) => (
            <div className="flex min-w-0 flex-col gap-0.5" key={stat.label}>
              <dt className="truncate text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="text-sm font-medium tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

const samples = [42, 58, 71, 64, 88, 93, 76, 55, 47, 62, 81, 69];

const zones = [
  { from: 0, to: 60, color: "var(--ok-series-1, var(--chart-1))" }, // healthy
  { from: 60, to: 85, color: "var(--ok-series-2, var(--chart-2))" }, // warm
  { from: 85, to: 100, color: "var(--destructive)" }, // hot
];

// A new sample every couple of seconds. Each one sweeps on from where the dial is: no remount, no restart.
export default function GaugeChartLiveLoadExample() {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const timer = window.setInterval(() => setTick((n) => n + 1), 1800);
    return () => window.clearInterval(timer);
  }, []);

  const load = samples[tick % samples.length] ?? 0;
  const seen = samples.slice(0, Math.min(tick + 1, samples.length));
  const average = Math.round(seen.reduce((sum, v) => sum + v, 0) / seen.length);

  return (
    <GaugeCard
      title="حمل المعالج"
      meta="api-03 · مباشر"
      stats={[
        { label: "الآن", value: `${load}%` },
        { label: "المتوسط", value: `${average}%` },
        { label: "الذروة", value: `${Math.max(...seen)}%` },
      ]}
    >
      <Gauge
        value={load}
        centerValue={load}
        defaultLabel="المعالج"
        suffix="%"
        formatOptions={{ maximumFractionDigits: 0 }}
        arcStyle="solid"
        arcThickness={0.05}
        inactiveFillOpacity={0.5}
        zones={zones}
        zoneDisplay="both"
        needle={{ variant: "gradient", tip: "outer", length: 0.5 }}
        minWidth={0}
      />
    </GaugeCard>
  );
}
