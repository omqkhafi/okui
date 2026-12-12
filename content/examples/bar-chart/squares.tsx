import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", desktop: 14, mobile: 9 },
  { month: "Feb", desktop: 18, mobile: 11 },
  { month: "Mar", desktop: 12, mobile: 10 },
  { month: "Apr", desktop: 20, mobile: 13 },
  { month: "May", desktop: 17, mobile: 12 },
  { month: "Jun", desktop: 22, mobile: 15 },
];

// `variant="squares"` cuts each bar into squares. `track` draws the empty ones, and `squareFit` shares the gap so a column is as long as its value.
export default function BarChartSquaresExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "desktop", label: "Desktop" },
        { key: "mobile", label: "Mobile" },
      ]}
      variant="squares"
      track
      squareGap={3}
      aria-label="Visits by device"
    />
  );
}
