import * as React from "react";

import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartBrush } from "@/components/okui/chart-brush";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 90 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 7) + 120 * Math.sin(index / 2.3) + index * 9),
}));

// The strip draws the whole series, 72 px high, and is the control: the selection is hatched between two pill
// handles and what is outside it steps back. Drag a handle, the selection or outside it, or use the arrow keys on a
// handle. The chart tweens to the new range: its y scale and its line move, and the entrance does not play again.
export default function LineChartBrushExample() {
  const [range, setRange] = React.useState<[number, number]>([20, 59]);
  return (
    <div className="flex w-full flex-col gap-3">
      <LineChart data={days.slice(range[0], range[1] + 1)} aria-label="الزيارات" palette="default">
        <Grid strokeDasharray="3 5" />
        <Line dataKey="visits" label="الزيارات" />
        <XAxis />
        <YAxis />
        <ChartTooltip showDatePill />
      </LineChart>
      <ChartBrush
        data={days}
        dataKey="visits"
        height={72}
        length={days.length}
        value={range}
        onValueChange={setRange}
        formatLabel={(index) => days[index]!.date.toISOString().slice(0, 10)}
      />
    </div>
  );
}
