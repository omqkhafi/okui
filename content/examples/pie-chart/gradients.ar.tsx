import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const stops = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"] as const;

const data = [
  { label: "الاشتراكات", value: 52, fill: "url(#pie-gradient-0)" },
  { label: "الدفعات الواحدة", value: 30, fill: "url(#pie-gradient-1)" },
  { label: "المستردات", value: 18, fill: "url(#pie-gradient-2)" },
];

// A `fill` can be a gradient you draw as a child of the chart. The slices are drawn around the centre, so a
// gradient in the default object bounding box runs across each slice.
export default function PieChartGradientsExample() {
  return (
    <PieChart
      data={data}
      size={280}
      innerRadius={84}
      padAngle={0.02}
      cornerRadius={6}
      aria-label="الإيرادات حسب النوع"
    >
      {stops.map((color, index) => (
        <linearGradient id={`pie-gradient-${index}`} key={color} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={1} />
          <stop offset="100%" stopColor={color} stopOpacity={0.35} />
        </linearGradient>
      ))}
      {data.map((item, index) => (
        <PieSlice index={index} key={item.label} />
      ))}
      <PieCenter defaultLabel="الإيرادات" />
    </PieChart>
  );
}
