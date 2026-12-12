import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", low: -4, high: 5 },
  { month: "فبراير", low: -3, high: 7 },
  { month: "مارس", low: 1, high: 12 },
  { month: "أبريل", low: 5, high: 17 },
  { month: "مايو", low: 10, high: 22 },
  { month: "يونيو", low: 14, high: 26 },
  { month: "يوليو", low: 16, high: 29 },
  { month: "أغسطس", low: 15, high: 28 },
  { month: "سبتمبر", low: 11, high: 23 },
  { month: "أكتوبر", low: 6, high: 16 },
  { month: "نوفمبر", low: 1, high: 9 },
  { month: "ديسمبر", low: -2, high: 6 },
];

// `baseKey` makes a bar float from one value to another: a range, such as a low and a high.
export default function BarChartRangeExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "high", baseKey: "low", label: "النطاق", color: "chart-2" }]}
      format={(value) => `${value}°`}
      axisFormat={(value) => `${value}°`}
      grid={{ emphasis: [0] }}
      aria-label="نطاق الحرارة حسب الشهر"
    />
  );
}
