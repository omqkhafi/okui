// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// `relative: 1` keeps each layer of the stack solid right under its own edge.
export default function DitherStackedAreaExample() {
  return (
    <AreaChart data={days} stacked aria-label="الزيارات حسب المصدر">
      <Grid />
      <Area
        dataKey="organic"
        label="بحث طبيعي"
        color="var(--chart-1)"
        dither={{ cell: 2, relative: 1 }}
      />
      <Area
        dataKey="paid"
        label="إعلانات"
        color="var(--chart-2)"
        dither={{ cell: 2, relative: 1 }}
      />
      <Area
        dataKey="referral"
        label="إحالات"
        color="var(--chart-3)"
        dither={{ cell: 2, relative: 1 }}
      />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
