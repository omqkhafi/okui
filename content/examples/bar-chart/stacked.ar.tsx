import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", desktop: 4200, mobile: 3100, tablet: 900 },
  { month: "فبراير", desktop: 5100, mobile: 3600, tablet: 1000 },
  { month: "مارس", desktop: 3800, mobile: 3300, tablet: 800 },
  { month: "أبريل", desktop: 6400, mobile: 4100, tablet: 1200 },
  { month: "مايو", desktop: 5900, mobile: 4600, tablet: 1100 },
  { month: "يونيو", desktop: 7300, mobile: 5200, tablet: 1500 },
];

// `stacked` piles the series up in one bar for each category. `stackGap` leaves a space between the segments.
export default function BarChartStackedExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "desktop", label: "الحاسوب" },
        { key: "mobile", label: "الجوال" },
        { key: "tablet", label: "اللوحي" },
      ]}
      stacked
      stackGap={2}
      cap={4}
      aria-label="الزيارات حسب الجهاز"
    />
  );
}
