import { RadarArea, RadarChart, RadarGrid, RadarLabels } from "@/components/okui/radar-chart";

const metrics = [
  { key: "speed", label: "السرعة" },
  { key: "reliability", label: "الاعتمادية" },
  { key: "comfort", label: "الراحة" },
  { key: "efficiency", label: "الكفاءة" },
  { key: "safety", label: "الأمان" },
];

const data = [
  {
    label: "الطراز أ",
    values: { speed: 85, reliability: 78, comfort: 92, efficiency: 70, safety: 88 },
  },
  {
    label: "الطراز ب",
    color: "var(--ok-series-3, var(--chart-3))",
    values: { speed: 72, reliability: 90, comfort: 65, efficiency: 88, safety: 75 },
  },
];

// The rings without the spokes, for a softer look.
export default function RadarChartGridOnlyExample() {
  return (
    <div className="mx-auto aspect-square w-full max-w-[360px]">
      <RadarChart data={data} metrics={metrics} aria-label="طرازان">
        <RadarGrid />
        <RadarLabels />
        {data.map((item, index) => (
          <RadarArea key={item.label} index={index} />
        ))}
      </RadarChart>
    </div>
  );
}
