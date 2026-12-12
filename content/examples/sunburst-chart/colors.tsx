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

// A category takes its color from the palette, or `colors`. A node with a `color` of its own keeps it.
export default function SunburstChartColorsExample() {
  const { arcs } = buildArcs(data);

  return (
    <SunburstChart data={data} size={360} palette="ocean">
      {arcs.map((arc) => (
        <SunburstSegment index={arc.arcIndex} key={arc.id} />
      ))}
      <SunburstCenter />
      <SunburstLabels />
      <SunburstHint />
    </SunburstChart>
  );
}
