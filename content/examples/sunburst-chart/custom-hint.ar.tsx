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
  name: "الإيرادات",
  children: [
    {
      name: "المنتجات",
      children: [
        { name: "المؤسسات", value: 198 },
        { name: "المحترفون", value: 145 },
      ],
    },
    {
      name: "الخدمات",
      children: [
        { name: "الاستشارات", value: 160 },
        { name: "الدعم", value: 90 },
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
            <span>استكشف التفاصيل</span>
          )
        }
      </SunburstHint>
    </SunburstChart>
  );
}
