import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "الإعلانات" },
    { name: "العضوي" },
    { name: "الهبوط" },
    { name: "المنتج" },
    { name: "الدفع" },
  ],
  links: [
    { source: 0, target: 2, value: 40 },
    { source: 1, target: 2, value: 30 },
    { source: 2, target: 3, value: 50 },
    { source: 3, target: 4, value: 35 },
  ],
};

// أصغر مخطط: عقد باسم فقط، وكل جزء بقيمه الافتراضية، وصندوق أعرض. في الصفحة من اليمين إلى اليسار يكون العمود الأول عند اليمين ويجري التدفق نحو اليسار.
export default function SankeyChartBasicExample() {
  return (
    <SankeyChart
      data={data}
      aspectRatio="16 / 9"
      aria-label="الزوار من الإعلانات والبحث العضوي إلى الدفع"
    >
      <SankeyLink />
      <SankeyNode />
      <SankeyTooltip />
    </SankeyChart>
  );
}
