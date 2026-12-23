"use client";

import * as React from "react";

import { AreaChart, Area } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { SegmentBackground, SegmentLine } from "@/components/okui/chart-selection";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2024, 0, index + 1)),
  revenue: Math.floor(8000 + Math.sin(index / 5) * 4000 + ((index * 11) % 2000)),
  costs: Math.floor(5000 + Math.cos(index / 4) * 2000 + ((index * 7) % 1500)),
}));

const CURVES = [
  "monotone",
  "linear",
  "natural",
  "step",
  "basis",
  "cardinal",
  "catmullRom",
] as const;
type CurveChoice = (typeof CURVES)[number];

// Revenue against costs. Drag across the chart to select a range, and pick the curve of both areas.
export default function AreaChartInteractiveExample() {
  const [curve, setCurve] = React.useState<CurveChoice>("monotone");
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-end gap-2 text-sm">
        <span className="text-muted-foreground">المنحنى</span>
        <Select
          value={curve}
          onValueChange={(value) => setCurve(value as CurveChoice)}
          aria-label="المنحنى"
        >
          <SelectTrigger aria-label="المنحنى" />
          <SelectContent>
            {CURVES.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <AreaChart
        data={days}
        aspectRatio={4}
        selectable
        palette="default"
        aria-label="الإيرادات والتكاليف"
      >
        <Grid />
        <SegmentBackground />
        <Area dataKey="revenue" label="الإيرادات" curve={curve} fillOpacity={0.3} strokeWidth={2} />
        <Area dataKey="costs" label="التكاليف" curve={curve} fillOpacity={0.2} strokeWidth={1.5} />
        <SegmentLine edge="start" />
        <SegmentLine edge="end" />
        <XAxis />
        <ChartTooltip />
      </AreaChart>
    </div>
  );
}
