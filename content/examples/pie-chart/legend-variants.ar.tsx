import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";

const items = [
  { label: "الأمريكتان", value: 42500, maxValue: 100000, color: "#0ea5e9" },
  { label: "أوروبا", value: 31200, maxValue: 100000, color: "#a855f7" },
  { label: "آسيا", value: 21000, maxValue: 100000, color: "#f59e0b" },
  { label: "أفريقيا", value: 15800, maxValue: 100000, color: "#10b981" },
];

// A legend is composed, so it can be laid out in a row, and a value written your own way.
export default function PieChartLegendVariantsExample() {
  return (
    <div className="flex w-full flex-col gap-8">
      <ChartLegend items={items} className="flex-row flex-wrap justify-center gap-4">
        <ChartLegendItem className="flex items-center gap-2">
          <ChartLegendMarker className="h-2 w-2" />
          <ChartLegendLabel className="text-xs" />
        </ChartLegendItem>
      </ChartLegend>
      <ChartLegend items={items} className="mx-auto w-full max-w-xs">
        <ChartLegendItem className="flex items-center gap-3">
          <ChartLegendMarker />
          <ChartLegendLabel className="flex-1 text-sm" />
          <ChartLegendValue
            showPercentage
            formatValue={(value) => `${(value / 1000).toFixed(0)} ألف`}
            formatPercentage={(percentage) => `(${percentage.toFixed(1)}%)`}
          />
        </ChartLegendItem>
      </ChartLegend>
    </div>
  );
}
