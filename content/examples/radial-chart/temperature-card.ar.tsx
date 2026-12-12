"use client";

import * as React from "react";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import {
  RadialArea,
  RadialAxis,
  RadialChart,
  RadialLine,
  RadialScrubber,
  type RadialSeries,
} from "@/components/okui/radial-chart";

const series: RadialSeries[] = [{ dataKey: "avg", label: "المتوسط اليومي" }];

const noise = (i: number, seed: number) =>
  0.5 + 0.28 * Math.sin(i * 0.83 + seed * 5.1) + 0.22 * Math.sin(i * 0.21 + seed * 2.3);

// One datum per day of a leap year, °F: the normal mean, low and high, and the record low and high.
const days = Array.from({ length: 366 }, (_, i) => {
  const avg = 58.6 + 6.4 * Math.sin(((i - 110) / 366) * 2 * Math.PI);
  return {
    date: Date.UTC(2024, 0, 1 + i),
    avg: Math.round((avg + (noise(i, 1) - 0.5) * 2) * 10) / 10,
    min: Math.round((avg - 8 - noise(i, 2) * 1.5) * 10) / 10,
    max: Math.round((avg + 9 + noise(i, 3) * 3) * 10) / 10,
    minmin: Math.round(avg - 16 - noise(i, 6) * 4),
    maxmax: Math.round(avg + 22 + noise(i, 7) * 18),
  };
});

const annual = {
  avg: days.reduce((sum, d) => sum + d.avg, 0) / days.length,
  min: Math.min(...days.map((d) => d.min)),
  max: Math.max(...days.map((d) => d.max)),
  minmin: Math.min(...days.map((d) => d.minmin)),
  maxmax: Math.max(...days.map((d) => d.maxmax)),
};

const dayFormat = new Intl.DateTimeFormat("ar-u-ca-gregory-nu-latn", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const color = "var(--ok-series-1, var(--chart-1))";

function Range({
  label,
  low,
  high,
  opacity,
}: {
  label: string;
  low: number;
  high: number;
  opacity: number;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span
        aria-hidden="true"
        className="h-2 w-3 shrink-0 rounded-sm"
        style={{ background: color, opacity }}
      />
      <span className="flex-1 text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums">
        {Math.round(low)}–{Math.round(high)}°ف
      </span>
    </div>
  );
}

// A year of temperatures wrapped into a loop, with the hovered day's normals and records beside it.
export default function RadialChartTemperatureCardExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  const day = hovered === null ? null : days[hovered];
  const stats = day ?? annual;

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>سان فرانسيسكو (SFO)</CardTitle>
        <CardAction className="text-xs text-muted-foreground">1999–2018</CardAction>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
        <div className="w-full max-w-[220px] shrink-0 sm:max-w-[240px]">
          <RadialChart
            angleType="time"
            data={days}
            xDataKey="date"
            series={series}
            valueKeys={["minmin", "maxmax"]}
            minValue="auto"
            maxValue="auto"
            niceValues={false}
            hoveredIndex={hovered}
            onHoverChange={setHovered}
            aria-label="درجة الحرارة اليومية على مدار السنة"
          >
            <RadialAxis showCircle={false} showValueLabels={false} />
            <RadialArea
              dataKey="maxmax"
              baseDataKey="minmin"
              color={color}
              fillOpacity={0.14}
              rampFrom={1}
              stroke="none"
              curve="linear"
            />
            <RadialArea
              dataKey="max"
              baseDataKey="min"
              color={color}
              fillOpacity={0.3}
              rampFrom={1}
              stroke="none"
              curve="linear"
            />
            <RadialLine dataKey="avg" strokeWidth={1.5} />
            <RadialScrubber variant="gradient" />
          </RadialChart>
        </div>
        <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
          <div>
            <div className="text-3xl font-semibold tracking-tight tabular-nums">
              {stats.avg.toFixed(1)}°ف
            </div>
            <div className="text-xs text-muted-foreground">
              {day ? `متوسط يوم ${dayFormat.format(day.date)}` : "المتوسط السنوي"}
            </div>
          </div>
          <div className="flex flex-col gap-1.5 border-t border-border pt-3">
            <Range
              label={day ? "المعتاد الأدنى–الأعلى" : "النطاق المعتاد"}
              low={stats.min}
              high={stats.max}
              opacity={0.45}
            />
            <Range
              label="القياسي الأدنى–الأعلى"
              low={stats.minmin}
              high={stats.maxmax}
              opacity={0.2}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
