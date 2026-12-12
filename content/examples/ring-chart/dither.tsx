import { DitherPattern } from "@/components/okui/chart-dither";
import { resolveColor } from "@/lib/okui/chart-core";
import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";

const rings: RingData[] = [
  { label: "Organic", value: 4250, maxValue: 5000 },
  { label: "Paid", value: 3120, maxValue: 5000 },
  { label: "Email", value: 2100, maxValue: 5000 },
];

const fills = rings.map((r, i) => ({ ...r, fill: `url(#ring-dither-${i})` }));

// Point a ring's `fill` at a `DitherPattern` with `kind="angular"` to break the arc into pixels. Each ring has its own
// pattern, with `span` set to its arc, so it fades in from the start and ends solid at its head.
export default function RingChartDitherExample() {
  return (
    <RingChart data={fills} size={300} aria-label="Sessions by channel">
      {rings.map((r, i) => (
        <DitherPattern
          key={`dither-${r.label}`}
          id={`ring-dither-${i}`}
          kind="angular"
          color={resolveColor(r.color, i)}
          span={(2 * Math.PI * r.value) / r.maxValue}
        />
      ))}
      {fills.map((r, i) => (
        <Ring index={i} key={r.label} />
      ))}
      <RingCenter defaultLabel="Total Sessions" />
    </RingChart>
  );
}
