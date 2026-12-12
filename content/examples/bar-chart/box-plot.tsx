import { BarChart } from "@/components/okui/bar-chart";
import { boxPlotData } from "@/lib/okui/bar-chart-core";

const rows = [
  { endpoint: "Login", values: [118, 96, 141, 102, 248, 110, 125, 133] },
  { endpoint: "Search", values: [231, 305, 198, 274, 620, 250, 262, 290] },
  { endpoint: "Checkout", values: [330, 410, 365, 298, 380, 355, 402, 350] },
  { endpoint: "Export", values: [880, 940, 760, 1020, 905, 860, 1500, 910] },
];

const data = boxPlotData(rows);

// A box plot is a bar from the first to the third quartile, a whisker with outliers, and a tick at the median. `boxPlotData` works the numbers out from raw samples.
export default function BarChartBoxPlotExample() {
  return (
    <BarChart
      data={data}
      x="endpoint"
      series={[{ key: "boxQ3", baseKey: "boxQ1", label: "Q3", color: "chart-2" }]}
      whisker={{ low: "boxMin", high: "boxMax", outliers: "boxOutliers" }}
      ticks={[{ key: "boxMedian", color: "var(--background)", thickness: 2 }]}
      details={[
        { label: "Max", key: "boxMax" },
        { label: "Q3", key: "boxQ3" },
        { label: "Median", key: "boxMedian" },
        { label: "Q1", key: "boxQ1" },
        { label: "Min", key: "boxMin" },
      ]}
      format={(value) => `${Math.round(value)} ms`}
      axisFormat={(value) => `${value}`}
      cap={4}
      aria-label="Response time by endpoint"
    />
  );
}
