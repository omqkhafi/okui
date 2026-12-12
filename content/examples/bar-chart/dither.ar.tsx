import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", builds: 38 },
  { month: "فبراير", builds: 52 },
  { month: "مارس", builds: 44 },
  { month: "أبريل", builds: 61 },
  { month: "مايو", builds: 57 },
  { month: "يونيو", builds: 70 },
];

// `dither` fills a bar with dots that are solid at the value end and thin out toward the base. `from` and `to` set the density at each end.
export default function BarChartDitherExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "builds", label: "عمليات البناء", dither: { cell: 3, from: 1, to: 0.05 } }]}
      cap={0}
      aria-label="عمليات البناء كل أسبوع"
    />
  );
}
