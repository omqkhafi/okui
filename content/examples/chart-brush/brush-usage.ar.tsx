// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartBrush, ChartBrushLayout } from "@/components/okui/chart-brush";

const days = Array.from({ length: 90 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 6) + 120 * Math.sin(index / 2.3) + index * 9),
}));

const dateFormat = new Intl.DateTimeFormat("ar", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

// The layout keeps the range the brush picks and hands it to the chart as `xDomain`. Here the rows are
// filtered with it, so both axes fit the part in view.
export default function ChartBrushUsageExample() {
  return (
    <ChartBrushLayout
      className="w-full"
      data={days}
      height={72}
      brushStrip={({ brushSelection, height, onBrushSelectionChange }) => (
        <ChartBrush
          data={days}
          dataKey="visits"
          height={height}
          initialSelection={brushSelection ?? undefined}
          onSelectionChange={onBrushSelectionChange}
          formatLabel={(index) => dateFormat.format(days[index]!.date)}
          aria-label="نطاق الأيام"
        />
      )}
    >
      {({ xDomain }) => (
        <AreaChart
          data={
            xDomain ? days.filter((day) => day.date >= xDomain[0] && day.date <= xDomain[1]) : days
          }
          aria-label="الزيارات"
        >
          <Grid />
          <Area dataKey="visits" label="الزيارات" />
          <XAxis />
          <YAxis />
          <ChartTooltip />
        </AreaChart>
      )}
    </ChartBrushLayout>
  );
}
