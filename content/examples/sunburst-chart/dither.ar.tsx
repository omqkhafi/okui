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
  name: "الإيرادات",
  children: [
    {
      name: "المنتج",
      children: [
        {
          name: "المؤسسات",
          children: [
            {
              name: "أمريكا الشمالية",
              children: [
                { name: "مباشر", value: 52 },
                { name: "الشركاء", value: 38 },
              ],
            },
            { name: "أوروبا والشرق الأوسط", value: 60 },
            { name: "آسيا والمحيط الهادئ", value: 48 },
          ],
        },
        {
          name: "المحترف",
          children: [
            { name: "الفرق", value: 90 },
            { name: "الفرد", value: 55 },
          ],
        },
        { name: "المبتدئ", value: 95 },
      ],
    },
    {
      name: "الخدمات",
      children: [
        {
          name: "الاستشارات",
          children: [
            { name: "الاستراتيجية", value: 72 },
            { name: "التنفيذ", value: 88 },
          ],
        },
        {
          name: "الدعم",
          children: [
            { name: "المميز", value: 48 },
            { name: "القياسي", value: 42 },
          ],
        },
        { name: "التدريب", value: 55 },
      ],
    },
    {
      name: "الشركاء",
      children: [
        { name: "الإحالات", value: 120 },
        { name: "التسويق بالعمولة", value: 75 },
        {
          name: "الموزعون",
          children: [
            { name: "إقليمي", value: 64 },
            { name: "عالمي", value: 46 },
          ],
        },
      ],
    },
    {
      name: "أخرى",
      children: [
        { name: "التراخيص", value: 85 },
        { name: "الفعاليات", value: 42 },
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
