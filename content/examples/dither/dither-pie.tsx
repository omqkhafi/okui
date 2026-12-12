// SPDX-License-Identifier: Apache-2.0
import { DitherPattern } from "@/components/okui/chart-dither";
import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "Build", value: 4120 },
  { label: "Test", value: 3010 },
  { label: "Deploy", value: 2240 },
  { label: "Other", value: 1150 },
];

const fills = data.map((item, i) => ({ ...item, fill: `url(#dither-pie-${i})` }));

// A `radial` dither is sparse at the center and solid at the edge. `colors` makes one pattern for each
// slice, with the ids `dither-pie-0`, `dither-pie-1` and so on.
export default function DitherPieExample() {
  return (
    <PieChart data={fills} size={280} aria-label="Pipeline time">
      <DitherPattern
        id="dither-pie"
        kind="radial"
        colors={["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]}
      />
      {fills.map((item, i) => (
        <PieSlice index={i} key={item.label} />
      ))}
    </PieChart>
  );
}
