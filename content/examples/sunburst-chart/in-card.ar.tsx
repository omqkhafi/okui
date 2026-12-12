import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  buildArcs,
  SunburstCenter,
  SunburstChart,
  SunburstHint,
  SunburstLabels,
  SunburstSegment,
  type SunburstNode,
} from "@/components/okui/sunburst-chart";
import { useLocale } from "@/hooks/okui/use-messages";
import { createFormatters } from "@/lib/okui/chart-core";

const data: SunburstNode = {
  name: "الإيرادات",
  children: [
    {
      name: "المنتجات",
      children: [
        { name: "المؤسسات", value: 198 },
        { name: "المحترفون", value: 145 },
        { name: "المبتدئة", value: 95 },
      ],
    },
    {
      name: "الخدمات",
      children: [
        { name: "الاستشارات", value: 160 },
        { name: "الدعم", value: 90 },
        { name: "التدريب", value: 55 },
      ],
    },
    {
      name: "الشركاء",
      children: [
        { name: "الإحالات", value: 120 },
        { name: "المسوقون", value: 75 },
      ],
    },
  ],
};

// The chart is transparent, so it takes the card's background. The hint adds the value of the hovered segment.
export default function SunburstChartInCardExample() {
  const { arcs, total } = buildArcs(data);
  const format = createFormatters(useLocale());

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>الإيرادات</CardTitle>
        <CardDescription>حسب الخط والمنتج، بالآلاف.</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <SunburstChart data={data} size={360} className="[--chart-background:var(--card)]">
          {arcs.map((arc) => (
            <SunburstSegment index={arc.arcIndex} key={arc.id} />
          ))}
          <SunburstCenter />
          <SunburstLabels />
          <SunburstHint>
            {({ hintText, hoveredArc }) =>
              hoveredArc
                ? `${hintText}: ${format.number(hoveredArc.value)}`
                : `المجموع: ${format.number(total)}`
            }
          </SunburstHint>
        </SunburstChart>
      </CardContent>
    </Card>
  );
}
