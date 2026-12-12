import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { quarter: "Q1", north: 42, south: 31, west: 25 },
  { quarter: "Q2", north: 48, south: 35, west: 29 },
  { quarter: "Q3", north: 39, south: 40, west: 33 },
  { quarter: "Q4", north: 55, south: 38, west: 41 },
];

// `palette` picks the colors a series takes when it has none of its own: here three series from
// `sunset`. Set `--ok-series-1` to `--ok-series-5` in CSS to change one of them.
export default function BarChartPaletteExample() {
  return (
    <BarChart
      data={data}
      x="quarter"
      series={[
        { key: "north", label: "North" },
        { key: "south", label: "South" },
        { key: "west", label: "West" },
      ]}
      palette="sunset"
      aria-label="Sales by region and quarter"
    />
  );
}
