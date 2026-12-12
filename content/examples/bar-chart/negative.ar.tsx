import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", profit: 4200 },
  { month: "فبراير", profit: -1800 },
  { month: "مارس", profit: 2600 },
  { month: "أبريل", profit: -3400 },
  { month: "مايو", profit: 5100 },
  { month: "يونيو", profit: -900 },
  { month: "يوليو", profit: 3800 },
  { month: "أغسطس", profit: 6200 },
];

// Values below zero grow down from the zero line, which `grid.emphasis` draws as a line of its own.
// A stack puts the negative values below and the positive ones above.
export default function BarChartNegativeExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "profit", label: "الأرباح" }]}
      grid={{ emphasis: [0] }}
      axes={{ value: false }}
      cap={4}
      aria-label="الأرباح حسب الشهر"
    />
  );
}
