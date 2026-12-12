import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", desktop: 14, mobile: 9 },
  { month: "فبراير", desktop: 18, mobile: 11 },
  { month: "مارس", desktop: 12, mobile: 10 },
  { month: "أبريل", desktop: 20, mobile: 13 },
  { month: "مايو", desktop: 17, mobile: 12 },
  { month: "يونيو", desktop: 22, mobile: 15 },
];

// `variant="squares"` cuts each bar into squares. `track` draws the empty ones, and `squareFit` shares the gap so a column is as long as its value.
export default function BarChartSquaresExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "desktop", label: "الحاسوب" },
        { key: "mobile", label: "الجوال" },
      ]}
      variant="squares"
      track
      squareGap={3}
      aria-label="الزيارات حسب الجهاز"
    />
  );
}
