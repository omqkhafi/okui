import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", signups: 120 },
  { month: "Feb", signups: 180 },
  { month: "Mar", signups: 150 },
  { month: "Apr", signups: 240 },
  { month: "May", signups: 210 },
  { month: "Jun", signups: 300 },
];

// `cap` is the end of a bar: `round`, `square` or a radius in pixels. `gap` is the space between bands and `barWidth` fixes the thickness.
export default function BarChartCapsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "signups", label: "Signups" }]}
      cap="square"
      barWidth={28}
      aria-label="Signups per week"
    />
  );
}
