// SPDX-License-Identifier: Apache-2.0
import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendProgress,
  ChartLegendValue,
} from "@/components/okui/chart-legend";

const data = [
  { label: "بحث طبيعي", value: 4250, maxValue: 5000, color: "var(--chart-1)" },
  { label: "إعلانات", value: 3120, maxValue: 5000, color: "var(--chart-2)" },
  { label: "البريد", value: 2100, maxValue: 5000, color: "var(--chart-3)" },
  { label: "التواصل الاجتماعي", value: 1580, maxValue: 5000, color: "var(--chart-4)" },
];

// With a `maxValue`, an item has a progress bar and can show its share of it.
export default function ChartLegendProgressExample() {
  return (
    <ChartLegend className="w-full max-w-xs" items={data} title="الجلسات حسب القناة">
      <ChartLegendItem className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1">
        <ChartLegendMarker />
        <ChartLegendLabel />
        <ChartLegendValue showPercentage />
        <div className="col-span-full">
          <ChartLegendProgress />
        </div>
      </ChartLegendItem>
    </ChartLegend>
  );
}
