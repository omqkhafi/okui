import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { tier: "الفئة الأولى", score: 82, color: "var(--chart-1)" },
  { tier: "الفئة الثانية", score: 64, color: "var(--chart-2)" },
  { tier: "الفئة الثالثة", score: 47, color: "var(--chart-3)" },
  { tier: "الفئة الرابعة", score: 31, color: "var(--chart-4)" },
];

// `color` sets the color of a series, and `colorKey` a color for each bar from its row.
export default function BarChartColorsExample() {
  return (
    <BarChart
      data={data}
      x="tier"
      series={[{ key: "score", colorKey: "color", label: "الدرجة" }]}
      cap={6}
      aria-label="الدرجة حسب الفئة"
    />
  );
}
