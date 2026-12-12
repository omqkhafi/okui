import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", desktop: 14, mobile: 9 },
  { month: "فبراير", desktop: 18, mobile: 11 },
  { month: "مارس", desktop: 12, mobile: 10 },
  { month: "أبريل", desktop: 20, mobile: 13 },
  { month: "مايو", desktop: 17, mobile: 12 },
  { month: "يونيو", desktop: 22, mobile: 15 },
];

// `pattern` draws one of the pattern presets over a series, so two series are told apart without color.
export default function BarChartPatternsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "desktop", label: "الحاسوب", pattern: "diagonal-up" },
        { key: "mobile", label: "الجوال", pattern: "dots" },
      ]}
      cap={4}
      aria-label="الزيارات حسب الجهاز"
    />
  );
}
