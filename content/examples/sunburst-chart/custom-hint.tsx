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
      ],
    },
    {
      name: "Services",
      children: [
        { name: "Consulting", value: 160 },
        { name: "Support", value: 90 },
      ],
    },
  ],
};

// `SunburstHint` takes a function, which gets the text, the hovered arc and the focus.
export default function SunburstChartCustomHintExample() {
  const { arcs } = buildArcs(data);

  return (
    <SunburstChart data={data} size={360}>
      {arcs.map((arc) => (
        <SunburstSegment index={arc.arcIndex} key={arc.id} />
      ))}
      <SunburstCenter />
      <SunburstLabels />
      <SunburstHint>
        {({ hintText, hoveredArc }) =>
          hoveredArc ? (
            <span className="font-medium">{hintText}</span>
          ) : (
            <span>Explore the breakdown</span>
          )
        }
      </SunburstHint>
    </SunburstChart>
  );
}
