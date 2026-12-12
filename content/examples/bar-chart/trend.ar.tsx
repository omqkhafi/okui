import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", visits: 3200 },
  { month: "فبراير", visits: 3900 },
  { month: "مارس", visits: 3600 },
  { month: "أبريل", visits: 4800 },
  { month: "مايو", visits: 5100 },
  { month: "يونيو", visits: 6000 },
];

// `trend` draws the least-squares line through the bars of a series, over them, and fades it in once they
// have landed. `style` is `dashed` by default, `solid` or `gradient`, and `fade` thins its ends.
export default function BarChartTrendExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "visits", label: "الزيارات" }]}
      trend={{ style: "gradient", fade: true }}
      cap={4}
      aria-label="الزيارات حسب الشهر"
    />
  );
}
