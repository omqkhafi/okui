import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { browser: "Chrome", share: 64 },
  { browser: "Safari", share: 19 },
  { browser: "Edge", share: 9 },
  { browser: "Firefox", share: 5 },
  { browser: "Other", share: 3 },
];

// `orientation="horizontal"` puts the categories at the start edge and grows the bars toward the end edge, which is the left in an RTL page.
export default function BarChartHorizontalExample() {
  return (
    <BarChart
      data={data}
      x="browser"
      series={[{ key: "share", label: "Share" }]}
      orientation="horizontal"
      format={(value) => `${value}%`}
      axisFormat={(value) => `${value}%`}
      cap={4}
      aria-label="Browser share"
    />
  );
}
