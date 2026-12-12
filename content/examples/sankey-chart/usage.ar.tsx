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

// مثال قسم الاستخدام: ثلاث عقد وتدفقان، وتسميات مدارة لتُقرأ على امتداد العقد.
export default function SankeyChartUsageExample() {
  return (
    <SankeyChart data={data} aria-label="التدفق من مصدر إلى صفحة إلى تحويل">
      <SankeyLink />
      <SankeyNode lineCap={4} labelOrientation="vertical" />
      <SankeyTooltip />
    </SankeyChart>
  );
}
