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

// The same waterfall laid on its side, with the labels at the start edge.
export default function BarChartWaterfallHorizontalExample() {
  return (
    <BarChart
      data={data}
      x="label"
      orientation="horizontal"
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
