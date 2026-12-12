import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "البحث العضوي", category: "source" },
    { name: "الصفحة الرئيسية", category: "landing" },
    { name: "تحوّل", category: "outcome" },
  ],
  links: [
    { source: 0, target: 1, value: 100 },
    { source: 1, target: 2, value: 80 },
  ],
};

// يدير `labelOrientation="vertical"` التسميات ربع دورة على امتداد حافة العقدة. أعطِ الجانبين مساحة أكبر عبر `margin` كي لا تُقتطع التسمية المدارة. الهامش بجوانب منطقية: `start` و`end`.
export default function SankeyChartLabelOrientationExample() {
  return (
    <SankeyChart
      data={data}
      margin={{ top: 40, end: 80, bottom: 40, start: 80 }}
      aria-label="التدفق من مصدر إلى صفحة إلى تحويل"
    >
      <SankeyLink />
      <SankeyNode labelOrientation="vertical" />
      <SankeyTooltip />
    </SankeyChart>
  );
}
