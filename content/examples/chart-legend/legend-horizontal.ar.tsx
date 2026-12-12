// SPDX-License-Identifier: Apache-2.0
import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
} from "@/components/okui/chart-legend";

const data = [
  { label: "بحث طبيعي", value: 4250, maxValue: 5000, color: "var(--chart-1)" },
  { label: "إعلانات", value: 3120, maxValue: 5000, color: "var(--chart-2)" },
  { label: "البريد", value: 2100, maxValue: 5000, color: "var(--chart-3)" },
  { label: "التواصل الاجتماعي", value: 1580, maxValue: 5000, color: "var(--chart-4)" },
];

// The container is a column. Its classes turn it into a row that wraps.
export default function ChartLegendHorizontalExample() {
  return (
    <ChartLegend className="flex-row flex-wrap justify-center gap-4" items={data}>
      <ChartLegendItem className="flex items-center gap-2">
        <ChartLegendMarker className="h-2 w-2" />
        <ChartLegendLabel className="text-xs" />
      </ChartLegendItem>
    </ChartLegend>
  );
}
