import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", visits: 3200 },
  { month: "فبراير", visits: 4100 },
  { month: "مارس", visits: 3600 },
  { month: "أبريل", visits: 5200 },
  { month: "مايو", visits: 4800 },
  { month: "يونيو", visits: 6100 },
];

// `surface` gives the chart the look of a Card, in the look of the page's fields: outline, soft or bare.
export default function BarChartSurfaceExample() {
  return (
    <div className="w-full px-2 py-6 sm:px-8">
      <BarChart
        data={data}
        x="month"
        series={[{ key: "visits", label: "الزيارات" }]}
        aria-label="الزيارات حسب الشهر"
        surface
        grid={{ dashed: true, fade: true }}
        axes={{ value: false }}
        highlight
      />
    </div>
  );
}
