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
        { name: "Affiliates", value: 75 },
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
        <CardTitle>Revenue</CardTitle>
        <CardDescription>By line and product, in thousands.</CardDescription>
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
                : `Total: ${format.number(total)}`
            }
          </SunburstHint>
        </SunburstChart>
      </CardContent>
    </Card>
  );
}
