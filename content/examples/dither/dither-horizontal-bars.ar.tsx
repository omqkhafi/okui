// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { region: "أمريكا الشمالية", requests: 4200 },
  { region: "أوروبا", requests: 3400 },
  { region: "آسيا", requests: 2900 },
  { region: "أمريكا الجنوبية", requests: 1600 },
  { region: "أفريقيا", requests: 900 },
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
          label: "الطلبات",
          color: "var(--chart-3)",
          dither: { cell: 3, gap: 1 },
        },
      ]}
      orientation="horizontal"
      cap={4}
      aria-label="الطلبات حسب المنطقة"
    />
  );
}
