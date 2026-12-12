import {
  buildArcs,
  SunburstCenter,
  SunburstChart,
  SunburstHint,
  SunburstLabels,
  SunburstSegment,
  type SunburstNode,
} from "@/components/okui/sunburst-chart";

const data: SunburstNode = {
  name: "Revenue",
  children: [
    {
      name: "Product",
      children: [
        { name: "Enterprise", value: 198 },
        { name: "Pro", value: 145 },
        { name: "Starter", value: 95 },
      ],
    },
    {
      name: "Services",
      children: [
        { name: "Consulting", value: 160 },
        { name: "Support", value: 90 },
        { name: "Training", value: 55 },
      ],
    },
    {
      name: "Partners",
      children: [
        { name: "Referrals", value: 120 },
        { name: "Affiliates", value: 75, color: "var(--muted-foreground)" },
      ],
    },
  ],
};

// A category takes its color from `colors` by place, or from the `palette`. A node with a `color` of its own keeps it.
export default function SunburstChartColorsExample() {
  const { arcs } = buildArcs(data);

  return (
    <SunburstChart
      data={data}
      size={360}
      colors={["oklch(0.62 0.16 25)", "oklch(0.6 0.12 220)", "oklch(0.6 0.14 150)"]}
    >
      {arcs.map((arc) => (
        <SunburstSegment index={arc.arcIndex} key={arc.id} />
      ))}
      <SunburstCenter />
      <SunburstLabels />
      <SunburstHint />
    </SunburstChart>
  );
}
