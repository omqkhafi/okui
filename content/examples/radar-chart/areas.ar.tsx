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
    values: { speed: 80, reliability: 70, comfort: 60, safety: 90, efficiency: 75 },
  },
  {
    label: "هاتشباك",
    values: { speed: 70, reliability: 55, comfort: 75, safety: 65, efficiency: 85 },
  },
  {
    label: "شاحنة",
    values: { speed: 50, reliability: 85, comfort: 70, safety: 80, efficiency: 45 },
  },
];

// `showPoints` and `showStroke` turn the dots and the outline of a polygon off, leaving the fill.
export default function RadarChartAreasExample() {
  return (
    <RadarChart data={data} metrics={metrics} size={400} aria-label="مقارنة السيارات بالحدود فقط">
      <RadarGrid />
      <RadarAxis />
      <RadarLabels />
      {data.map((item, index) => (
        <RadarArea key={item.label} index={index} showPoints={false} showStroke={false} />
      ))}
    </RadarChart>
  );
}
