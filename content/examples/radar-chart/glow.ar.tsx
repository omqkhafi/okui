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

// `showGlow` lights the series under the pointer, and `interactive` labels respond to the pointer. `offset` and `fontSize` set where the labels sit and how big they are.
export default function RadarChartGlowExample() {
  return (
    <RadarChart data={data} metrics={metrics} size={400} aria-label="مقارنة السيارات مع توهّج">
      <RadarGrid />
      <RadarAxis />
      <RadarLabels offset={20} fontSize={12} interactive />
      {data.map((item, index) => (
        <RadarArea key={item.label} index={index} showGlow />
      ))}
    </RadarChart>
  );
}
