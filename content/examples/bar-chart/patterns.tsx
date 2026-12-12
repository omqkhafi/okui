import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", desktop: 14, mobile: 9 },
  { month: "Feb", desktop: 18, mobile: 11 },
  { month: "Mar", desktop: 12, mobile: 10 },
  { month: "Apr", desktop: 20, mobile: 13 },
  { month: "May", desktop: 17, mobile: 12 },
  { month: "Jun", desktop: 22, mobile: 15 },
];

// `pattern` draws one of the pattern presets over a series, so two series are told apart without color.
export default function BarChartPatternsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "desktop", label: "Desktop", pattern: "diagonal-up" },
        { key: "mobile", label: "Mobile", pattern: "dots" },
      ]}
      cap={4}
      aria-label="Visits by device"
    />
  );
}
