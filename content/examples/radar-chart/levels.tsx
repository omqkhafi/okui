import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
} from "@/components/okui/radar-chart";

const metrics = [
  { key: "speed", label: "Speed" },
  { key: "reliability", label: "Reliability" },
  { key: "comfort", label: "Comfort" },
  { key: "safety", label: "Safety" },
  { key: "efficiency", label: "Efficiency" },
];
const data = [
  {
    label: "Sedan",
    color: "#3b82f6",
    values: { speed: 80, reliability: 70, comfort: 60, safety: 90, efficiency: 75 },
  },
  {
    label: "Hatchback",
    color: "#f59e0b",
    values: { speed: 70, reliability: 55, comfort: 75, safety: 65, efficiency: 85 },
  },
  {
    label: "Truck",
    color: "#10b981",
    values: { speed: 50, reliability: 85, comfort: 70, safety: 80, efficiency: 45 },
  },
];

// Four rings instead of five, a smaller margin, and the level labels written as percentages.
export default function RadarChartLevelsExample() {
  return (
    <RadarChart
      data={data}
      metrics={metrics}
      size={360}
      levels={4}
      margin={50}
      aria-label="Cars compared on four levels"
    >
      <RadarGrid format={(value) => `${value}%`} />
      <RadarAxis />
      <RadarLabels />
      {data.map((item, index) => (
        <RadarArea key={item.label} index={index} />
      ))}
    </RadarChart>
  );
}
