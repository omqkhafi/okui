// SPDX-License-Identifier: Apache-2.0
import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";

const revenue = [
  { label: "الأمريكتان", value: 42000, maxValue: 100000, color: "var(--chart-1)" },
  { label: "أوروبا", value: 31000, maxValue: 100000, color: "var(--chart-2)" },
  { label: "آسيا", value: 21000, maxValue: 100000, color: "var(--chart-3)" },
];

// `formatValue` and `formatPercentage` write the figures your way.
export default function ChartLegendFormatExample() {
  return (
    <ChartLegend className="w-full max-w-xs" items={revenue}>
      <ChartLegendItem className="flex items-center gap-3">
        <ChartLegendMarker />
        <ChartLegendLabel className="flex-1 text-sm font-medium" />
        <ChartLegendValue
          formatValue={(value) => `${(value / 1000).toFixed(0)} ألف دولار`}
          showPercentage
          formatPercentage={(percentage) => `(${percentage.toFixed(1)}%)`}
        />
      </ChartLegendItem>
    </ChartLegend>
  );
}
