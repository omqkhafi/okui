import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", revenue: 12000, profit: 4500 },
  { month: "فبراير", revenue: 15500, profit: 5200 },
  { month: "مارس", revenue: 11000, profit: 3800 },
  { month: "أبريل", revenue: 18500, profit: 7100 },
  { month: "مايو", revenue: 16800, profit: 5400 },
  { month: "يونيو", revenue: 21200, profit: 8800 },
];

// `depth` draws each bar as a block seen head on, with a side and a top. The bars away from the middle show more of their side.
export default function BarChartDepthExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "revenue", label: "الإيرادات" }]}
      depth
      gap={0.35}
      aria-label="الإيرادات حسب الشهر"
    />
  );
}
