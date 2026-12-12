import { BarChart } from "@/components/okui/bar-chart";
import { waterfallData } from "@/lib/okui/bar-chart-core";

const rows = [
  { label: "Revenue", value: 420, total: true },
  { label: "Services", value: 130 },
  { label: "Cost of sales", value: -180 },
  { label: "Payroll", value: -140 },
  { label: "Marketing", value: -60 },
  { label: "Gross", total: true },
  { label: "Tax", value: -35 },
  { label: "Net", total: true },
];

// Each row gets where it starts and ends on the running total, its kind and its color.
const data = waterfallData(rows).map((row) => ({
  ...row,
  change: row.waterfallEnd - row.waterfallStart,
}));

// A waterfall is a range bar on a running total. `waterfallData` works out where each bar starts and ends, and colors gains, losses and totals.
export default function BarChartWaterfallExample() {
  return (
    <BarChart
      data={data}
      x="label"
      series={[
        {
          key: "waterfallEnd",
          baseKey: "waterfallStart",
          colorKey: "waterfallColor",
          label: "Profit and loss",
        },
      ]}
      details={[{ label: "Change", key: "change" }]}
      axisFormat={(value) => `$${value}`}
      cap={4}
      aria-label="Profit and loss"
    />
  );
}
