import * as React from "react";

import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartBrush } from "@/components/okui/chart-brush";

const days = Array.from({ length: 90 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 6) + index * 9),
}));

const dateFormat = new Intl.DateTimeFormat("ar", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

// Two handles pick the rows shown, and the value axis follows the part in view. They move with the
// arrow keys, Home, End and Page Up and Down, and run from the start edge like the chart.
export default function AreaChartBrushExample() {
  const [range, setRange] = React.useState<[number, number]>([0, days.length - 1]);
  return (
    <div className="flex w-full flex-col gap-3">
      <AreaChart data={days.slice(range[0], range[1] + 1)} aria-label="الزيارات">
        <Grid />
        <Area dataKey="visits" label="الزيارات" fadeBottom={100} />
        <XAxis />
        <YAxis />
        <ChartTooltip />
      </AreaChart>
      <ChartBrush
        length={days.length}
        value={range}
        onValueChange={setRange}
        formatLabel={(index) => dateFormat.format(days[index]!.date)}
        aria-label="نطاق الأيام"
      />
    </div>
  );
}
