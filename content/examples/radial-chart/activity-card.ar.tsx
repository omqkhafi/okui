"use client";

import * as React from "react";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import {
  RadialAxis,
  RadialChart,
  RadialDotBar,
  RadialScrubber,
  type RadialSeries,
} from "@/components/okui/radial-chart";

type Hour = { time: string; dineIn: number | null; takeaway: number | null };

const series: RadialSeries[] = [
  { dataKey: "dineIn", label: "في المقهى" },
  { dataKey: "takeaway", label: "للخارج", color: "var(--ok-series-3, var(--chart-3))" },
];

// Cups sold in each hour, `[dine in, takeaway]` from 00:00. Hours from 18:00 are still to come.
const counts: [number, number][] = [
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 0],
  [6, 22],
  [14, 58],
  [22, 84],
  [26, 61],
  [31, 38],
  [36, 34],
  [44, 41],
  [38, 36],
  [27, 24],
  [24, 30],
  [21, 33],
  [15, 26],
];

const hours: Hour[] = Array.from({ length: 24 }, (_, i) => ({
  time: `${String(i).padStart(2, "0")}:00`,
  dineIn: counts[i]?.[0] ?? null,
  takeaway: counts[i]?.[1] ?? null,
}));

const count = new Intl.NumberFormat("en-US");
const cups = (h: Hour) => (h.dineIn ?? 0) + (h.takeaway ?? 0);
const nextHour = (time: string) =>
  `${String((Number.parseInt(time, 10) + 1) % 24).padStart(2, "0")}:00`;

function StatRow({ color, label, value }: { color?: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {color ? (
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full"
          style={{ background: color }}
        />
      ) : null}
      <span className="flex-1 text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}

const totals = hours.reduce(
  (sum, h) => ({
    dineIn: sum.dineIn + (h.dineIn ?? 0),
    takeaway: sum.takeaway + (h.takeaway ?? 0),
  }),
  { dineIn: 0, takeaway: 0 },
);
const busiest = hours.reduce((best, h) => (cups(h) > cups(best) ? h : best));

// A dashboard card with a 24-hour dot clock beside its numbers. Point at an hour and the figures follow it.
export default function RadialChartActivityCardExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  const hour = hovered === null ? null : hours[hovered];
  const shown = hour ? { dineIn: hour.dineIn ?? 0, takeaway: hour.takeaway ?? 0 } : totals;

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>طلبات اليوم</CardTitle>
        <CardAction className="text-xs text-muted-foreground">مفتوح 06:00–20:00</CardAction>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
        <div className="w-full max-w-[200px] shrink-0 sm:max-w-[220px]">
          <RadialChart
            data={hours}
            xDataKey="time"
            series={series}
            hoveredIndex={hovered}
            onHoverChange={setHovered}
            aria-label="الأكواب المباعة حسب الساعة"
          >
            <RadialAxis />
            <RadialDotBar
              layout="columns"
              rows={5}
              dotSize={0.9}
              patterns={{ takeaway: { preset: "diagonal-up", strokeWidth: 1.5 } }}
            />
            <RadialScrubber rest="hidden" variant="dashed" />
          </RadialChart>
        </div>
        <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
          <div>
            <div className="text-3xl font-semibold tracking-tight tabular-nums">
              {count.format(shown.dineIn + shown.takeaway)}
            </div>
            <div className="text-xs text-muted-foreground">
              {hour ? `أكواب ${hour.time}–${nextHour(hour.time)}` : "أكواب مباعة اليوم"}
            </div>
          </div>
          <div className="flex flex-col gap-1.5 border-t border-border pt-3">
            <StatRow
              color="var(--ok-series-1, var(--chart-1))"
              label="في المقهى"
              value={count.format(shown.dineIn)}
            />
            <StatRow
              color="var(--ok-series-3, var(--chart-3))"
              label="للخارج"
              value={count.format(shown.takeaway)}
            />
            <StatRow label="ساعة الذروة" value={`${busiest.time} · ${cups(busiest)} كوبًا`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
