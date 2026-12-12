import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", builds: 38 },
  { month: "Feb", builds: 52 },
  { month: "Mar", builds: 44 },
  { month: "Apr", builds: 61 },
  { month: "May", builds: 57 },
  { month: "Jun", builds: 70 },
];

// `dither` fills a bar with dots that are solid at the value end and thin out toward the base. `from` and `to` set the density at each end.
export default function BarChartDitherExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "builds", label: "Builds", dither: { cell: 3, from: 1, to: 0.05 } }]}
      cap={0}
      aria-label="Builds per week"
    />
  );
}
