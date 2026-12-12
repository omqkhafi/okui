// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", builds: 38, previews: 22 },
  { month: "فبراير", builds: 52, previews: 31 },
  { month: "مارس", builds: 44, previews: 27 },
  { month: "أبريل", builds: 61, previews: 40 },
  { month: "مايو", builds: 57, previews: 36 },
  { month: "يونيو", builds: 70, previews: 45 },
];

export default function DitherStackedBarsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "builds", label: "عمليات البناء", color: "var(--chart-1)", dither: { cell: 2 } },
        { key: "previews", label: "المعاينات", color: "var(--chart-2)", dither: { cell: 2 } },
      ]}
      stacked
      cap={0}
      aria-label="البناء والمعاينات حسب الشهر"
    />
  );
}
