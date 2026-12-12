// SPDX-License-Identifier: Apache-2.0
import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";

const data = [
  { label: "Organic", value: 4250, maxValue: 5000, color: "var(--chart-1)" },
  { label: "Paid", value: 3120, maxValue: 5000, color: "var(--chart-2)" },
];

// The layout of one item is written once, and the legend draws it for every item.
export default function ChartLegendUsageExample() {
  return (
    <ChartLegend className="w-full max-w-xs" items={data} title="Traffic Sources">
      <ChartLegendItem className="flex items-center gap-3">
        <ChartLegendMarker />
        <ChartLegendLabel className="flex-1 text-sm font-medium" />
        <ChartLegendValue />
      </ChartLegendItem>
    </ChartLegend>
  );
}
