// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
}));

// `fade` hides the labels round the pointer even when no date pill is drawn.
export default function XAxisFadeExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="users" label="المستخدمون" />
      <XAxis hoverEffect="fade" />
      <ChartTooltip showDatePill={false} />
    </LineChart>
  );
}
