import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
} from "@/components/okui/radar-chart";

const metrics = [
  { key: "speed", label: "السرعة" },
  { key: "reliability", label: "الاعتمادية" },
  { key: "comfort", label: "الراحة" },
  { key: "efficiency", label: "الكفاءة" },
  { key: "safety", label: "الأمان" },
];

const data = [
  {
    label: "المنتج",
    color: "var(--ok-series-2, var(--chart-2))",
    values: { speed: 95, reliability: 40, comfort: 20, efficiency: 90, safety: 55 },
  },
];

// One lopsided profile, without the dots at its corners.
export default function RadarChartSingleSeriesExample() {
  return (
    <div className="mx-auto aspect-square w-full max-w-[360px]">
      <RadarChart data={data} metrics={metrics} aria-label="ملف المنتج">
        <RadarGrid />
        <RadarAxis />
        <RadarLabels />
        <RadarArea index={0} showPoints={false} />
      </RadarChart>
    </div>
  );
}
