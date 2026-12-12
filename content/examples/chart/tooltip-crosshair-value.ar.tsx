// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartCrosshair } from "@/components/okui/chart-crosshair";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
}));

// A line across at the pointer with its value on the y axis, and a line down on the nearest row.
export default function TooltipCrosshairValueExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات" margin={{ start: 24 }}>
      <Grid />
      <Line dataKey="users" label="المستخدمون" color="var(--chart-line-primary)" />
      <YAxis />
      <XAxis />
      <ChartCrosshair rollDigits format={{ maximumFractionDigits: 0 }} />
      <ChartTooltip showCrosshair={false} />
    </LineChart>
  );
}
