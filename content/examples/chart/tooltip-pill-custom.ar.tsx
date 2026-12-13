// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
}));

// `datePill` draws your own pill under the crosshair. It is wider, so the axis hides more round it.
export default function TooltipPillCustomExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="users" label="المستخدمون" color="var(--chart-line-primary)" />
      <XAxis tickerHalfWidth={76} />
      <ChartTooltip
        showDatePill
        datePill={({ label, point }) => (
          <span className="block rounded-full border border-border bg-background px-3 py-1 text-xs font-medium whitespace-nowrap text-foreground shadow-sm">
            {label} · {Number(point.users).toLocaleString("en-US")}
          </span>
        )}
      />
    </LineChart>
  );
}
