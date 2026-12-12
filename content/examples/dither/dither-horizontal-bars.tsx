// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { region: "North America", requests: 4200 },
  { region: "Europe", requests: 3400 },
  { region: "Asia", requests: 2900 },
  { region: "South America", requests: 1600 },
  { region: "Africa", requests: 900 },
];

// The dense end follows the value end of the bar, and `gap` leaves a space between the squares.
export default function DitherHorizontalBarsExample() {
  return (
    <BarChart
      data={data}
      x="region"
      series={[
        {
          key: "requests",
          label: "Requests",
          color: "var(--chart-3)",
          dither: { cell: 3, gap: 1 },
        },
      ]}
      orientation="horizontal"
      cap={4}
      aria-label="Requests by region"
    />
  );
}
