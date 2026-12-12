// SPDX-License-Identifier: Apache-2.0
import { DitherPattern } from "@/components/okui/chart-dither";
import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "Build", value: 4120 },
  { label: "Test", value: 3010 },
  { label: "Deploy", value: 2240 },
  { label: "Other", value: 1150 },
];

const fills = data.map((item, i) => ({ ...item, fill: `url(#dither-tone-${i})` }));

// `kind="flat"` paints one density everywhere. Several, with different `from` values, make a palette of
// one color.
export default function DitherFlatExample() {
  return (
    <PieChart data={fills} size={280} padAngle={0.03} aria-label="Pipeline time">
      {[1, 0.7, 0.45, 0.25].map((tone, i) => (
        <DitherPattern
          key={tone}
          id={`dither-tone-${i}`}
          kind="flat"
          from={tone}
          color="var(--chart-1)"
        />
      ))}
      {fills.map((item, i) => (
        <PieSlice index={i} key={item.label} />
      ))}
    </PieChart>
  );
}
