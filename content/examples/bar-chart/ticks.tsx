import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { team: "North", closed: 82, target: 90 },
  { team: "South", closed: 104, target: 95 },
  { team: "East", closed: 67, target: 80 },
  { team: "West", closed: 91, target: 85 },
  { team: "Central", closed: 58, target: 70 },
];

// `ticks` draws a line across each bar at a value, such as a target. Here the bars also carry a pattern, so the series reads without color.
export default function BarChartTicksExample() {
  return (
    <BarChart
      data={data}
      x="team"
      series={[{ key: "closed", label: "Closed", color: "chart-4", pattern: "diagonal-up" }]}
      ticks={[{ key: "target", color: "var(--foreground)", dash: "4 3", width: 1.3 }]}
      details={[{ label: "Target", key: "target" }]}
      axes={{ value: false }}
      cap={4}
      aria-label="Tickets closed against target"
    />
  );
}
