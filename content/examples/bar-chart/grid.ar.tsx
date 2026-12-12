import { BarChart } from "@/components/okui/bar-chart";

const data = Array.from({ length: 24 }, (_, index) => ({
  month: `M${index + 1}`,
  sales: Math.round(40 + 30 * Math.sin(index / 3) + index * 2.5),
}));

// `grid` takes lines between the categories as well as at the values, and a stronger line at the values you
// name. `axes` caps how many category names are written, by chart width, and how many figures the value axis has.
export default function BarChartGridExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "sales", label: "المبيعات" }]}
      grid={{ categories: true, dashed: true, emphasis: [80] }}
      axes={{ maxLabels: { base: 6, sm: 12 }, ticks: 4 }}
      references={[{ value: 80, label: "الهدف" }]}
      gap={0.3}
      aria-label="المبيعات على مدى عامين"
    />
  );
}
