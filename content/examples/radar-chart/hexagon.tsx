import { RadarArea, RadarChart, RadarGrid, RadarLabels } from "@/components/okui/radar-chart";

const metrics = [
  { key: "js", label: "JS" },
  { key: "ts", label: "TS" },
  { key: "react", label: "React" },
  { key: "css", label: "CSS" },
  { key: "node", label: "Node" },
  { key: "sql", label: "SQL" },
];

const data = [
  {
    label: "Senior",
    color: "var(--ok-series-1, var(--chart-1))",
    values: { js: 95, ts: 90, react: 88, css: 75, node: 82, sql: 70 },
  },
  {
    label: "Junior",
    color: "var(--ok-series-3, var(--chart-3))",
    values: { js: 70, ts: 50, react: 65, css: 80, node: 40, sql: 35 },
  },
];

// Six metrics as fills only: no outline, no dots, no glow, and no numbers on the grid.
export default function RadarChartHexagonExample() {
  return (
    <div className="mx-auto aspect-square w-full max-w-[360px]">
      <RadarChart data={data} metrics={metrics} aria-label="Skills of two developers">
        <RadarGrid showLabels={false} />
        <RadarLabels />
        {data.map((item, index) => (
          <RadarArea
            key={item.label}
            index={index}
            showGlow={false}
            showPoints={false}
            showStroke={false}
          />
        ))}
      </RadarChart>
    </div>
  );
}
