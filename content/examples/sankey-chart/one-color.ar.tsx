import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "بحث", category: "source" },
    { name: "اجتماعي", category: "source" },
    { name: "إعلانات", category: "source" },
    { name: "مباشر", category: "source" },
    { name: "المدونة", category: "landing" },
    { name: "الأسعار", category: "landing" },
    { name: "تحوّل", category: "outcome" },
    { name: "المنتج", category: "landing" },
    { name: "غادر", category: "outcome" },
  ],
  links: [
    { source: 0, target: 4, value: 4200 },
    { source: 0, target: 5, value: 1500 },
    { source: 1, target: 4, value: 2800 },
    { source: 1, target: 7, value: 600 },
    { source: 2, target: 5, value: 3100 },
    { source: 2, target: 7, value: 2200 },
    { source: 3, target: 5, value: 1800 },
    { source: 3, target: 7, value: 1100 },
    { source: 4, target: 6, value: 3500 },
    { source: 4, target: 8, value: 3500 },
    { source: 5, target: 6, value: 4200 },
    { source: 5, target: 8, value: 2200 },
    { source: 7, target: 6, value: 2500 },
    { source: 7, target: 8, value: 1400 },
  ],
};

// كل التدفقات بلون واحد خافت: يرسمها `stroke` متشابهة، ويُلغي `useGradient={false}` التدرّج، فتحمل العقد الألوان.
export default function SankeyChartOneColorExample() {
  return (
    <SankeyChart
      data={data}
      aspectRatio="16 / 9"
      margin={{ top: 20, end: 56, bottom: 40, start: 56 }}
      nodePadding={24}
      nodeWidth={16}
      aria-label="الجلسات من المصادر إلى الصفحات إلى النتائج"
    >
      <SankeyLink
        stroke="var(--ok-series-3, var(--chart-3))"
        strokeOpacity={0.3}
        useGradient={false}
      />
      <SankeyNode lineCap={4} labelOrientation="vertical" />
      <SankeyTooltip />
    </SankeyChart>
  );
}
