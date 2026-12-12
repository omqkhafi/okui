import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
} from "@/components/okui/radar-chart";

const metrics = [
  { key: "speed", label: "السرعة" },
  { key: "reliability", label: "الموثوقية" },
  { key: "comfort", label: "الراحة" },
  { key: "safety", label: "الأمان" },
  { key: "efficiency", label: "الكفاءة" },
];
const data = [
  {
    label: "سيدان",
    color: "#3b82f6",
    values: { speed: 80, reliability: 70, comfort: 60, safety: 90, efficiency: 75 },
  },
  {
    label: "هاتشباك",
    color: "#f59e0b",
    values: { speed: 70, reliability: 55, comfort: 75, safety: 65, efficiency: 85 },
  },
  {
    label: "شاحنة",
    color: "#10b981",
    values: { speed: 50, reliability: 85, comfort: 70, safety: 80, efficiency: 45 },
  },
];

// `animate={false}` draws the grid, the spokes, the labels and the polygons in place, with no enter.
export default function RadarChartStaticExample() {
  return (
    <RadarChart
      data={data}
      metrics={metrics}
      size={400}
      animate={false}
      aria-label="مقارنة السيارات دون حركة"
    >
      <RadarGrid />
      <RadarAxis />
      <RadarLabels />
      {data.map((item, index) => (
        <RadarArea key={item.label} index={index} />
      ))}
    </RadarChart>
  );
}
