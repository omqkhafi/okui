// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Deadline } from "@/components/okui/chart-reference";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 22 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 9, 1 + index)),
  scope: Math.round(100 * (1 - Math.exp(-(index + 1) / 5)) + 40),
  completed: Math.round(100 * (1 - Math.exp(-(index + 1) / 7))),
}));

// A line at the due date, its name beside it, and a striped stretch after it that fades out.
export default function DeadlineOverviewExample() {
  return (
    <LineChart data={days} aria-label="تقدّم المشروع">
      <Grid />
      <Deadline date={new Date(Date.UTC(2026, 9, 15))} label="التسليم 15 أكتوبر" />
      <Line dataKey="scope" label="النطاق" />
      <Line dataKey="completed" label="المنجز" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
