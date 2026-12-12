// SPDX-License-Identifier: Apache-2.0
import { DitherPattern } from "@/components/okui/chart-dither";
import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";
import { resolveColor } from "@/lib/okui/chart-core";

const rings: RingData[] = [
  { label: "بحث طبيعي", value: 4250, maxValue: 5000 },
  { label: "إعلانات", value: 3120, maxValue: 5000 },
  { label: "البريد", value: 2100, maxValue: 5000 },
  { label: "التواصل الاجتماعي", value: 1050, maxValue: 5000 },
];

const fills = rings.map((ring, i) => ({ ...ring, fill: `url(#dither-ring-${i})` }));

// In an RTL page the ring is mirrored: it starts at 3 o'clock and runs the other way. The pattern is
// turned round with it: `startAngle` is the head of the arc, and `from` and `to` are swapped.
export default function DitherRingsExample() {
  return (
    <RingChart data={fills} size={300} aria-label="عمليات النشر حسب المصدر">
      {rings.map((ring, i) => (
        <DitherPattern
          key={ring.label}
          id={`dither-ring-${i}`}
          kind="angular"
          color={resolveColor(undefined, i)}
          cell={2}
          radius={150}
          from={1}
          to={0}
          startAngle={Math.PI / 2 - (2 * Math.PI * ring.value) / ring.maxValue}
          span={(2 * Math.PI * ring.value) / ring.maxValue}
        />
      ))}
      {fills.map((ring, i) => (
        <Ring index={i} key={ring.label} />
      ))}
      <RingCenter defaultLabel="عمليات النشر" />
    </RingChart>
  );
}
