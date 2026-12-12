import {
  RadialAxis,
  RadialBar,
  RadialCenter,
  RadialChart,
  RadialLegend,
} from "@/components/okui/radial-chart";

const series = [
  { dataKey: "desktop", label: "Desktop" },
  { dataKey: "mobile", label: "Mobile" },
];
const data = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 173, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 214, mobile: 140 },
  { month: "Jul", desktop: 248, mobile: 160 },
  { month: "Aug", desktop: 276, mobile: 175 },
  { month: "Sep", desktop: 231, mobile: 150 },
  { month: "Oct", desktop: 262, mobile: 185 },
  { month: "Nov", desktop: 290, mobile: 210 },
  { month: "Dec", desktop: 318, mobile: 240 },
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
      aria-label="Visits by device and month"
    >
      <RadialBar />
      <RadialAxis showCircle={false} />
      <RadialCenter />
      <RadialLegend />
    </RadialChart>
  );
}
