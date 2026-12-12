// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
}));

// Your classes are merged over the classes of the pill.
export default function TooltipPillStyleExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="users" label="المستخدمون" color="var(--chart-line-primary)" />
      <XAxis />
      <ChartTooltip
        showDatePill
        datePillAnimation="static"
        datePillClassName="rounded-(--ok-radius-badge) bg-(color:--chart-line-primary) text-(color:--primary-foreground)"
      />
    </LineChart>
  );
}
