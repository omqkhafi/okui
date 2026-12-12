import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", profit: 4200 },
  { month: "فبراير", profit: -1800 },
  { month: "مارس", profit: 2600 },
  { month: "أبريل", profit: -3400 },
  { month: "مايو", profit: 5100 },
  { month: "يونيو", profit: -900 },
  { month: "يوليو", profit: 3800 },
  { month: "أغسطس", profit: 6200 },
].map((row) => ({ ...row, color: row.profit >= 0 ? "var(--success)" : "var(--destructive)" }));

// A value below zero hangs below the zero line, and `colorKey` colors each dot by its sign.
export default function BarChartLollipopProfitLossExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "profit", colorKey: "color", label: "الأرباح" }]}
      variant="lollipop"
      grid={{ emphasis: [0] }}
      axes={{ value: false }}
      aria-label="الأرباح والخسائر حسب الشهر"
    />
  );
}
