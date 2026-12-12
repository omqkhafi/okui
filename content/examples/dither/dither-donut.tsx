// SPDX-License-Identifier: Apache-2.0
import { DitherPattern } from "@/components/okui/chart-dither";
import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "Build", value: 4120 },
  { label: "Test", value: 3010 },
  { label: "Deploy", value: 2240 },
  { label: "Other", value: 1150 },
];

const fills = data.map((item, i) => ({ ...item, fill: `url(#dither-donut-${i})` }));

// On a donut the ramp starts at the inner radius. With `from={1}` the inner edge is the solid one.
export default function DitherDonutExample() {
  return (
    <PieChart data={fills} innerRadius={80} padAngle={0.02} size={280} aria-label="Functions">
      <DitherPattern
        id="dither-donut"
        kind="radial"
        from={1}
        to={0.15}
        cell={2}
        colors={["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]}
      />
      {fills.map((item, i) => (
        <PieSlice index={i} key={item.label} />
      ))}
      <PieCenter defaultLabel="Functions" />
    </PieChart>
  );
}
