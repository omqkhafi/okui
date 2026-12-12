// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", builds: 38, previews: 22 },
  { month: "Feb", builds: 52, previews: 31 },
  { month: "Mar", builds: 44, previews: 27 },
  { month: "Apr", builds: 61, previews: 40 },
  { month: "May", builds: 57, previews: 36 },
  { month: "Jun", builds: 70, previews: 45 },
];

export default function DitherStackedBarsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "builds", label: "Builds", color: "var(--chart-1)", dither: { cell: 2 } },
        { key: "previews", label: "Previews", color: "var(--chart-2)", dither: { cell: 2 } },
      ]}
      stacked
      cap={0}
      aria-label="Builds and previews by month"
    />
  );
}
