import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", profit: 4200 },
  { month: "Feb", profit: -1800 },
  { month: "Mar", profit: 2600 },
  { month: "Apr", profit: -3400 },
  { month: "May", profit: 5100 },
  { month: "Jun", profit: -900 },
  { month: "Jul", profit: 3800 },
  { month: "Aug", profit: 6200 },
].map((row) => ({ ...row, color: row.profit >= 0 ? "var(--success)" : "var(--destructive)" }));

// A value below zero hangs below the zero line, and `colorKey` colors each dot by its sign.
export default function BarChartLollipopProfitLossExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "profit", colorKey: "color", label: "Profit" }]}
      variant="lollipop"
      grid={{ emphasis: [0] }}
      axes={{ value: false }}
      aria-label="Profit and loss by month"
    />
  );
}
