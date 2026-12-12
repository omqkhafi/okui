import { DitherPattern } from "@/components/okui/chart-dither";
import {
  buildArcs,
  SunburstCenter,
  SunburstChart,
  SunburstHint,
  SunburstSegment,
  type SunburstNode,
} from "@/components/okui/sunburst-chart";

const data: SunburstNode = {
  name: "Revenue",
  children: [
    {
      name: "Product",
      children: [
        {
          name: "Enterprise",
          children: [
            {
              name: "North America",
              children: [
                { name: "Direct", value: 52 },
                { name: "Channel", value: 38 },
              ],
            },
            { name: "EMEA", value: 60 },
            { name: "APAC", value: 48 },
          ],
        },
        {
          name: "Pro",
          children: [
            { name: "Teams", value: 90 },
            { name: "Solo", value: 55 },
          ],
        },
        { name: "Starter", value: 95 },
      ],
    },
    {
      name: "Services",
      children: [
        {
          name: "Consulting",
          children: [
            { name: "Strategy", value: 72 },
            { name: "Implementation", value: 88 },
          ],
        },
        {
          name: "Support",
          children: [
            { name: "Premium", value: 48 },
            { name: "Standard", value: 42 },
          ],
        },
        { name: "Training", value: 55 },
      ],
    },
    {
      name: "Partners",
      children: [
        { name: "Referrals", value: 120 },
        { name: "Affiliates", value: 75 },
        {
          name: "Resellers",
          children: [
            { name: "Regional", value: 64 },
            { name: "Global", value: 46 },
          ],
        },
      ],
    },
    {
      name: "Other",
      children: [
        { name: "Licensing", value: 85 },
        { name: "Events", value: 42 },
      ],
    },
  ],
};

const colors = [1, 2, 3, 4, 5].map((n) => `var(--ok-series-${n}, var(--chart-${n}))`);

// One radial dither per category, solid at the core and breaking into pixels toward the outer rings. The
// dither does the fading, so `fillOpacity={1}` turns the depth fade off.
export default function SunburstChartDitherExample() {
  const { arcs } = buildArcs(data);

  return (
    <SunburstChart data={data} size={340}>
      <DitherPattern
        id="sunburst-dither"
        kind="radial"
        colors={colors}
        from={1}
        to={0.2}
        radius={170}
      />
      {arcs.map((arc) => (
        <SunburstSegment
          index={arc.arcIndex}
          key={arc.id}
          fill={`url(#sunburst-dither-${arc.categoryIndex % 5})`}
          fillOpacity={1}
        />
      ))}
      <SunburstCenter />
      <SunburstHint />
    </SunburstChart>
  );
}
