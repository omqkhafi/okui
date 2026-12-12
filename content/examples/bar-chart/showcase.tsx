import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", revenue: 12000, profit: 4500 },
  { month: "Feb", revenue: 15500, profit: 5200 },
  { month: "Mar", revenue: 11000, profit: 3800 },
  { month: "Apr", revenue: 18500, profit: 7100 },
  { month: "May", revenue: 16800, profit: 5400 },
  { month: "Jun", revenue: 21200, profit: 8800 },
];

// A showcase: two series from the palette, one with a gradient, bars that rise in turn and step back
// as one is read, a dashed grid that fades at its ends, no value axis, a band and a label for the
// category in use, figures in the bars and a line for the target.
export default function BarChartShowcaseExample() {
  return (
    <div className="w-full px-2 py-6 sm:px-8">
      <BarChart
        data={data}
        x="month"
        series={[
          { key: "revenue", label: "Revenue" },
          { key: "profit", label: "Profit", gradient: true },
        ]}
        aria-label="Revenue and profit by month"
        axes={{ value: false }}
        grid={{ dashed: true, fade: true }}
        highlight
        palette="default"
        margin={{ top: 28, bottom: 36 }}
        references={[{ value: 16000, label: "Target" }]}
        valueLabels={{ orientation: "horizontal", format: (value) => `${value / 1000}K` }}
      />
    </div>
  );
}
