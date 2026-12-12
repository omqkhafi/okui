import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "البحث العضوي", category: "source" },
    { name: "البحث المدفوع", category: "source" },
    { name: "التواصل المدفوع", category: "source" },
    { name: "البريد", category: "source" },
    { name: "الإحالات", category: "source" },
    { name: "مباشر", category: "source" },
    { name: "المدونة", category: "landing" },
    { name: "الأسعار", category: "landing" },
    { name: "المنتج", category: "landing" },
    { name: "التوثيق", category: "landing" },
    { name: "الصفحة الرئيسية", category: "landing" },
    { name: "تحوّل", category: "outcome" },
    { name: "تفاعل", category: "outcome" },
    { name: "ارتد", category: "outcome" },
  ],
  links: [
    { source: 0, target: 6, value: 4200 },
    { source: 0, target: 9, value: 2800 },
    { source: 0, target: 7, value: 1500 },
    { source: 1, target: 7, value: 3100 },
    { source: 1, target: 8, value: 2200 },
    { source: 1, target: 6, value: 800 },
    { source: 2, target: 6, value: 2800 },
    { source: 2, target: 10, value: 1900 },
    { source: 2, target: 8, value: 600 },
    { source: 3, target: 7, value: 2100 },
    { source: 3, target: 8, value: 1400 },
    { source: 3, target: 6, value: 900 },
    { source: 4, target: 6, value: 1800 },
    { source: 4, target: 9, value: 1200 },
    { source: 4, target: 7, value: 700 },
    { source: 5, target: 10, value: 3500 },
    { source: 5, target: 7, value: 1800 },
    { source: 5, target: 8, value: 1100 },
    { source: 6, target: 11, value: 2100 },
    { source: 6, target: 12, value: 4800 },
    { source: 6, target: 13, value: 3600 },
    { source: 7, target: 11, value: 4500 },
    { source: 7, target: 12, value: 3200 },
    { source: 7, target: 13, value: 1500 },
    { source: 8, target: 11, value: 2800 },
    { source: 8, target: 12, value: 1900 },
    { source: 8, target: 13, value: 600 },
    { source: 9, target: 11, value: 800 },
    { source: 9, target: 12, value: 2400 },
    { source: 9, target: 13, value: 800 },
    { source: 10, target: 11, value: 1200 },
    { source: 10, target: 12, value: 1800 },
    { source: 10, target: 13, value: 2400 },
  ],
};

// يرسم `showLabels={false}` العقد والتدفقات وحدها، فيمكن أن تصغر الهوامش. وتبقى الأداة المنبثقة تسمّي ما تشير إليه، ويبقى الجدول لقارئ الشاشة.
export default function SankeyChartNoLabelsExample() {
  return (
    <SankeyChart
      data={data}
      aspectRatio="16 / 9"
      margin={{ top: 16, end: 16, bottom: 16, start: 16 }}
      aria-label="الزيارات من المصادر إلى الصفحات إلى النتائج"
    >
      <SankeyLink />
      <SankeyNode showLabels={false} />
      <SankeyTooltip />
    </SankeyChart>
  );
}
