import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", visits: 3200 },
  { month: "Feb", visits: 4100 },
  { month: "Mar", visits: 3600 },
  { month: "Apr", visits: 5200 },
  { month: "May", visits: 4800 },
  { month: "Jun", visits: 6100 },
];

// `surface` gives the chart the look of a Card, in the look of the page's fields: outline, soft or bare.
export default function BarChartSurfaceExample() {
  return (
    <div className="w-full px-2 py-6 sm:px-8">
      <BarChart
        data={data}
        x="month"
        series={[{ key: "visits", label: "Visits" }]}
        aria-label="Visits by month"
        surface
        grid={{ dashed: true, fade: true }}
        axes={{ value: false }}
        highlight
      />
    </div>
  );
}
