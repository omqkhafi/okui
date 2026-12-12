import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { tier: "Tier 1", score: 82, color: "var(--chart-1)" },
  { tier: "Tier 2", score: 64, color: "var(--chart-2)" },
  { tier: "Tier 3", score: 47, color: "var(--chart-3)" },
  { tier: "Tier 4", score: 31, color: "var(--chart-4)" },
];

// `color` sets the color of a series, and `colorKey` a color for each bar from its row.
export default function BarChartColorsExample() {
  return (
    <BarChart
      data={data}
      x="tier"
      series={[{ key: "score", colorKey: "color", label: "Score" }]}
      cap={6}
      aria-label="Score by tier"
    />
  );
}
