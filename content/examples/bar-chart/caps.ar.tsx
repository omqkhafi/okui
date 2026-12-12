import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", signups: 120 },
  { month: "فبراير", signups: 180 },
  { month: "مارس", signups: 150 },
  { month: "أبريل", signups: 240 },
  { month: "مايو", signups: 210 },
  { month: "يونيو", signups: 300 },
];

// `cap` is the end of a bar: `round`, `square` or a radius in pixels. `gap` is the space between bands and `barWidth` fixes the thickness.
export default function BarChartCapsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "signups", label: "التسجيلات" }]}
      cap="square"
      barWidth={28}
      aria-label="التسجيلات كل أسبوع"
    />
  );
}
