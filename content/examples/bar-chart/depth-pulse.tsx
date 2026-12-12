import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", revenue: 12000 },
  { month: "Feb", revenue: 15500 },
  { month: "Mar", revenue: 11000 },
  { month: "Apr", revenue: 18500 },
  { month: "May", revenue: 16800 },
  { month: "Jun", revenue: 21200 },
];

// `depth` takes options too: how dark the shadow under each block is, and a row to run a slow sweep of light
// up, such as the month that is still going. `paused` holds it still.
export default function BarChartDepthPulseExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "revenue", label: "Revenue" }]}
      depth={{ ground: 0.4, pulse: data.length - 1 }}
      gap={0.35}
      aria-label="Revenue by month"
    />
  );
}
