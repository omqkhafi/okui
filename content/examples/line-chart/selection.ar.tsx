import * as React from "react";

import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { SegmentBackground, SegmentLine } from "@/components/okui/chart-selection";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
  signups: Math.round(180 + 50 * Math.sin(index / 3 + 1) + index * 3),
}));

// `selectable` lets a range be dragged out, or moved with Shift and the arrow keys. Escape clears it.
export default function LineChartSelectionExample() {
  const [range, setRange] = React.useState<{ from: number; to: number } | null>(null);
  const total = range
    ? days.slice(range.from, range.to + 1).reduce((sum, day) => sum + day.visits, 0)
    : null;
  return (
    <div className="flex w-full flex-col gap-3">
      <LineChart data={days} aria-label="تحديد الزيارات" selectable onSelectionChange={setRange}>
        <Grid />
        <SegmentBackground />
        <Line dataKey="visits" label="الزيارات" />
        <SegmentLine edge="start" />
        <SegmentLine edge="end" />
        <XAxis />
        <YAxis />
        <ChartTooltip />
      </LineChart>
      <p className="text-sm text-muted-foreground">
        {total === null
          ? "اسحب على الرسم البياني لتحديد مدى."
          : `المحدد: ${total.toLocaleString("ar-u-nu-latn")}`}
      </p>
    </div>
  );
}
