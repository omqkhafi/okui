import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { variant: "Control", rate: 4.1, low: 3.6, high: 4.6 },
  { variant: "Short form", rate: 5.2, low: 4.6, high: 5.8 },
  { variant: "Social proof", rate: 4.7, low: 4.0, high: 5.4 },
  { variant: "Price anchor", rate: 6.0, low: 5.1, high: 6.9 },
  { variant: "Urgency", rate: 3.8, low: 3.1, high: 4.5 },
];

// `whisker` draws a line with a cap at each end on every bar, for an error bar or an interval. Work out the low and high ends in your rows.
export default function BarChartWhiskerExample() {
  return (
    <BarChart
      data={data}
      x="variant"
      series={[{ key: "rate", label: "Rate", color: "chart-2" }]}
      whisker={{ low: "low", high: "high" }}
      format={(value) => `${value}%`}
      axisFormat={(value) => `${value}%`}
      details={[
        { label: "Min", key: "low" },
        { label: "Max", key: "high" },
      ]}
      cap={4}
      aria-label="Conversion rate by variant"
    />
  );
}
