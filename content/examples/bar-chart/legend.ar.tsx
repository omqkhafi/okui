import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", desktop: 4200, mobile: 3100, tablet: 900 },
  { month: "فبراير", desktop: 4600, mobile: 3800, tablet: 1100 },
  { month: "مارس", desktop: 4100, mobile: 4400, tablet: 800 },
  { month: "أبريل", desktop: 5200, mobile: 5100, tablet: 1000 },
  { month: "مايو", desktop: 4900, mobile: 5900, tablet: 1200 },
  { month: "يونيو", desktop: 5400, mobile: 6600, tablet: 1100 },
];

// The legend is a toggle for each series: press one to take its series out of the chart, and the bars and the
// axis move to fit. Pointing at one brings its series forward. The last one shown cannot be turned off.
export default function BarChartLegendExample() {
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
      aria-label="الزيارات حسب الجهاز"
    />
  );
}
