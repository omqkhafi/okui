import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", revenue: 12000, profit: 4500 },
  { month: "فبراير", revenue: 15500, profit: 5200 },
  { month: "مارس", revenue: 11000, profit: 3800 },
  { month: "أبريل", revenue: 18500, profit: 7100 },
  { month: "مايو", revenue: 16800, profit: 5400 },
  { month: "يونيو", revenue: 21200, profit: 8800 },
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
          { key: "revenue", label: "الإيرادات" },
          { key: "profit", label: "الأرباح", gradient: true },
        ]}
        aria-label="الإيرادات والأرباح حسب الشهر"
        axes={{ value: false }}
        grid={{ dashed: true, fade: true }}
        highlight
        palette="default"
        margin={{ top: 28, bottom: 36 }}
        references={[{ value: 16000, label: "الهدف" }]}
        valueLabels={{ orientation: "horizontal", format: (value) => `${value / 1000} ألف` }}
      />
    </div>
  );
}
