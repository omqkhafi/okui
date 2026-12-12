import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", visits: 3200 },
  { month: "Feb", visits: 3900 },
  { month: "Mar", visits: 3600 },
  { month: "Apr", visits: 4800 },
  { month: "May", visits: 5100 },
  { month: "Jun", visits: 6000 },
];

// `trend` draws the least-squares line through the bars of a series, over them, and fades it in once they
// have landed. `style` is `dashed` by default, `solid` or `gradient`, and `fade` thins its ends.
export default function BarChartTrendExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "visits", label: "Visits" }]}
      trend={{ style: "gradient", fade: true }}
      cap={4}
      aria-label="Visits by month"
    />
  );
}
