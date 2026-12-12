// SPDX-License-Identifier: Apache-2.0
import { DitherPattern } from "@/components/okui/chart-dither";
import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";
import { resolveColor } from "@/lib/okui/chart-core";

const rings: RingData[] = [
  { label: "Organic", value: 4250, maxValue: 5000 },
  { label: "Paid", value: 3120, maxValue: 5000 },
  { label: "Email", value: 2100, maxValue: 5000 },
  { label: "Social", value: 1050, maxValue: 5000 },
];

const fills = rings.map((ring, i) => ({ ...ring, fill: `url(#dither-ring-${i})` }));

// A ring starts at 9 o'clock and runs clockwise, so each pattern starts there too, with `span` set
// to the ring's arc: the arc fades in from its start and ends solid at its head.
export default function DitherRingsExample() {
  return (
    <RingChart data={fills} size={300} aria-label="Deploys by source">
      {rings.map((ring, i) => (
        <DitherPattern
          key={ring.label}
          id={`dither-ring-${i}`}
          kind="angular"
          color={resolveColor(undefined, i)}
          cell={2}
          radius={150}
          startAngle={-Math.PI / 2}
          span={(2 * Math.PI * ring.value) / ring.maxValue}
        />
      ))}
      {fills.map((ring, i) => (
        <Ring index={i} key={ring.label} />
      ))}
      <RingCenter defaultLabel="Deploys" />
    </RingChart>
  );
}
