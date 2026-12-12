import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", low: -4, high: 5 },
  { month: "Feb", low: -3, high: 7 },
  { month: "Mar", low: 1, high: 12 },
  { month: "Apr", low: 5, high: 17 },
  { month: "May", low: 10, high: 22 },
  { month: "Jun", low: 14, high: 26 },
  { month: "Jul", low: 16, high: 29 },
  { month: "Aug", low: 15, high: 28 },
  { month: "Sep", low: 11, high: 23 },
  { month: "Oct", low: 6, high: 16 },
  { month: "Nov", low: 1, high: 9 },
  { month: "Dec", low: -2, high: 6 },
];

// `baseKey` makes a bar float from one value to another: a range, such as a low and a high.
export default function BarChartRangeExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "high", baseKey: "low", label: "Range", color: "chart-2" }]}
      format={(value) => `${value}°`}
      axisFormat={(value) => `${value}°`}
      grid={{ emphasis: [0] }}
      aria-label="Temperature range by month"
    />
  );
}
