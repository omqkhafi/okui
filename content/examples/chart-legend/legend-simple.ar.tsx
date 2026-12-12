// SPDX-License-Identifier: Apache-2.0
import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";

const data = [
  { label: "بحث طبيعي", value: 4250, maxValue: 5000, color: "var(--chart-1)" },
  { label: "إعلانات", value: 3120, maxValue: 5000, color: "var(--chart-2)" },
  { label: "البريد", value: 2100, maxValue: 5000, color: "var(--chart-3)" },
  { label: "التواصل الاجتماعي", value: 1580, maxValue: 5000, color: "var(--chart-4)" },
];

// A marker, a label and a value in one row.
export default function ChartLegendSimpleExample() {
  return (
    <ChartLegend className="w-full max-w-xs" items={data}>
      <ChartLegendItem className="flex items-center gap-3">
        <ChartLegendMarker />
        <ChartLegendLabel className="flex-1 text-sm font-medium" />
        <ChartLegendValue />
      </ChartLegendItem>
    </ChartLegend>
  );
}
