import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
} from "@/components/okui/radar-chart";

const metrics = [
  { key: "speed", label: "السرعة" },
  { key: "power", label: "القوة" },
  { key: "technique", label: "التقنية" },
];

const data = [
  { label: "اللاعب أ", color: "#3b82f6", values: { speed: 85, power: 70, technique: 90 } },
  { label: "اللاعب ب", color: "#f59e0b", values: { speed: 65, power: 95, technique: 60 } },
];

// Three metrics, two players and a fixed size.
export default function PerformanceRadar() {
  return (
    <RadarChart data={data} metrics={metrics} size={400} aria-label="مقارنة اللاعبين">
      <RadarGrid />
      <RadarAxis />
      <RadarLabels />
      {data.map((item, index) => (
        <RadarArea key={item.label} index={index} />
      ))}
    </RadarChart>
  );
}
