import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { team: "الشمال", closed: 82, target: 90 },
  { team: "الجنوب", closed: 104, target: 95 },
  { team: "الشرق", closed: 67, target: 80 },
  { team: "الغرب", closed: 91, target: 85 },
  { team: "الوسط", closed: 58, target: 70 },
];

// `ticks` draws a line across each bar at a value, such as a target. Here the bars also carry a pattern, so the series reads without color.
export default function BarChartTicksExample() {
  return (
    <BarChart
      data={data}
      x="team"
      series={[{ key: "closed", label: "المغلقة", color: "chart-4", pattern: "diagonal-up" }]}
      ticks={[{ key: "target", color: "var(--foreground)", dash: "4 3", width: 1.3 }]}
      details={[{ label: "الهدف", key: "target" }]}
      axes={{ value: false }}
      cap={4}
      aria-label="التذاكر المغلقة مقابل الهدف"
    />
  );
}
