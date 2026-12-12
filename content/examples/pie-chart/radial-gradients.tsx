import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const stops = [
  ["#0ea5e9", "#06b6d4"],
  ["#a855f7", "#ec4899"],
  ["#f59e0b", "#ef4444"],
] as const;

const data = [
  { label: "Chrome", value: 275, fill: "url(#pie-radial-0)" },
  { label: "Safari", value: 200, fill: "url(#pie-radial-1)" },
  { label: "Firefox", value: 187, fill: "url(#pie-radial-2)" },
];

// A radial gradient of its own for each slice, drawn as a child of the chart and pointed at by `fill`.
export default function PieChartRadialGradientsExample() {
  return (
    <PieChart data={data} size={280} aria-label="Visits by browser">
      {stops.map(([from, to], index) => (
        <radialGradient id={`pie-radial-${index}`} key={from}>
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </radialGradient>
      ))}
      {data.map((item, index) => (
        <PieSlice index={index} key={item.label} />
      ))}
    </PieChart>
  );
}
