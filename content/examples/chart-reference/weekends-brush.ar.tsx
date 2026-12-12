// SPDX-License-Identifier: Apache-2.0
import * as React from "react";

import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { ChartBrush } from "@/components/okui/chart-brush";
import { Deadline, Weekends } from "@/components/okui/chart-reference";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 420 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(400 + index * 1.4 + 90 * Math.sin(index / 9) + 40 * Math.sin(index / 2.6)),
}));

// The weekends are worked out from the days in view. Widen the range until a day is narrower than 3 px
// and they are left out; narrow it and they come back.
export default function WeekendsBrushExample() {
  const [range, setRange] = React.useState<[number, number]>([243, 303]);
  return (
    <div className="flex w-full flex-col gap-3">
      <LineChart data={days.slice(range[0], range[1] + 1)} aria-label="الزيارات">
        <Grid />
        <Weekends minDayWidth={3} />
        <Deadline date={new Date(Date.UTC(2026, 9, 1))} label="الإطلاق" />
        <Line dataKey="visits" label="الزيارات" />
        <XAxis />
        <ChartTooltip />
      </LineChart>
      <ChartBrush
        data={days}
        dataKey="visits"
        value={range}
        onValueChange={setRange}
        formatLabel={(index) => days[index]!.date.toISOString().slice(0, 10)}
      />
    </div>
  );
}
