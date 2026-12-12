import {
  RadialAxis,
  RadialBar,
  RadialCenter,
  RadialChart,
  RadialLegend,
} from "@/components/okui/radial-chart";

const series = [
  { dataKey: "desktop", label: "الحاسوب" },
  { dataKey: "mobile", label: "الجوال" },
];
const data = [
  { month: "يناير", desktop: 186, mobile: 80 },
  { month: "فبراير", desktop: 305, mobile: 200 },
  { month: "مارس", desktop: 237, mobile: 120 },
  { month: "أبريل", desktop: 173, mobile: 190 },
  { month: "مايو", desktop: 209, mobile: 130 },
  { month: "يونيو", desktop: 214, mobile: 140 },
  { month: "يوليو", desktop: 248, mobile: 160 },
  { month: "أغسطس", desktop: 276, mobile: 175 },
  { month: "سبتمبر", desktop: 231, mobile: 150 },
  { month: "أكتوبر", desktop: 262, mobile: 185 },
  { month: "نوفمبر", desktop: 290, mobile: 210 },
  { month: "ديسمبر", desktop: 318, mobile: 240 },
];

// A year as 12 bars round a circle, the two series stacked. `maxValue="stacked"` gives the chart one scale, and
// the centre shows the total, or the hovered month's.
export default function RadialChartOverviewExample() {
  return (
    <RadialChart
      angleType="band"
      data={data}
      xDataKey="month"
      series={series}
      maxValue="stacked"
      aria-label="الزيارات حسب الجهاز والشهر"
    >
      <RadialBar />
      <RadialAxis showCircle={false} />
      <RadialCenter />
      <RadialLegend />
    </RadialChart>
  );
}
