// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const months = Array.from({ length: 12 }, (_, index) => ({
  date: new Date(Date.UTC(2026, index, 1)),
  visits: Math.round(4200 + 900 * Math.sin(index / 2) + index * 240),
}));

const writer = new Intl.DateTimeFormat("ar-u-nu-latn", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const labels = months.map((row) => writer.format(row.date));

// `dateLabels` gives the pill a text of your own for each row.
export default function TooltipPillLabelsExample() {
  return (
    <LineChart data={months} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <XAxis />
      <ChartTooltip showDatePill dateLabels={labels} />
    </LineChart>
  );
}
