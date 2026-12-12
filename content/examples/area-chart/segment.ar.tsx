import * as React from "react";

import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { SegmentBackground, SegmentLine } from "@/components/okui/chart-selection";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// Drag across the chart, or hold Shift and use the arrows, to select a range. `SegmentBackground`
// and `SegmentLine` mark it, and the range comes back in `onSelectionChange`.
export default function AreaChartSegmentExample() {
  const [range, setRange] = React.useState<{ from: number; to: number } | null>(null);
  const total = range
    ? days.slice(range.from, range.to + 1).reduce((sum, day) => sum + day.organic, 0)
    : null;
  return (
    <div className="flex w-full flex-col gap-3">
      <AreaChart
        data={days}
        selectable
        onSelectionChange={setRange}
        aria-label="الزيارات حسب المصدر"
      >
        <Grid />
        <SegmentBackground />
        <Area dataKey="organic" label="عضوية" />
        <SegmentLine edge="start" />
        <SegmentLine edge="end" />
        <XAxis />
        <YAxis />
        <ChartTooltip />
      </AreaChart>
      <p className="text-sm text-muted-foreground">
        {total === null
          ? "اسحب على الرسم البياني لتحديد مدى."
          : `المحدد: ${total.toLocaleString("ar-u-nu-latn")}`}
      </p>
    </div>
  );
}
