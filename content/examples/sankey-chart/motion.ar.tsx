import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "الميزانية" },
    { name: "الرواتب" },
    { name: "التسويق" },
    { name: "البنية التحتية" },
    { name: "الهندسة" },
    { name: "الدعم" },
    { name: "المبيعات" },
    { name: "الإعلانات" },
    { name: "الفعاليات" },
    { name: "الخوادم" },
    { name: "الأدوات" },
  ],
  links: [
    { source: 0, target: 1, value: 500 },
    { source: 0, target: 2, value: 200 },
    { source: 0, target: 3, value: 120 },
    { source: 1, target: 4, value: 260 },
    { source: 1, target: 5, value: 110 },
    { source: 1, target: 6, value: 130 },
    { source: 2, target: 7, value: 140 },
    { source: 2, target: 8, value: 60 },
    { source: 3, target: 9, value: 90 },
    { source: 3, target: 10, value: 30 },
  ],
};

// يقبل `enterTransition` نابضًا أو تدرّجًا زمنيًا للظهور، ويحدد `animationDuration` أساس تعاقبه. ويعيد `revealSignature` تشغيله عند تغيّره.
export default function SankeyChartMotionExample() {
  return (
    <SankeyChart
      data={data}
      aspectRatio="16 / 9"
      animationDuration={1600}
      enterTransition={{ type: "spring", stiffness: 60, damping: 20 }}
      aria-label="أين تذهب الميزانية"
    >
      <SankeyLink />
      <SankeyNode />
      <SankeyTooltip />
    </SankeyChart>
  );
}
