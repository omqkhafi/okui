import { BarChart } from "@/components/okui/bar-chart";
import { waterfallData } from "@/lib/okui/bar-chart-core";

const rows = [
  { label: "الإيرادات", value: 420, total: true },
  { label: "الخدمات", value: 130 },
  { label: "تكلفة المبيعات", value: -180 },
  { label: "الرواتب", value: -140 },
  { label: "التسويق", value: -60 },
  { label: "الإجمالي", total: true },
  { label: "الضريبة", value: -35 },
  { label: "الصافي", total: true },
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
          label: "الأرباح والخسائر",
        },
      ]}
      details={[{ label: "التغيير", key: "change" }]}
      axisFormat={(value) => `$${value}`}
      cap={4}
      aria-label="الأرباح والخسائر"
    />
  );
}
