import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { browser: "كروم", share: 64 },
  { browser: "سفاري", share: 19 },
  { browser: "إيدج", share: 9 },
  { browser: "فايرفوكس", share: 5 },
  { browser: "أخرى", share: 3 },
];

// `orientation="horizontal"` puts the categories at the start edge and grows the bars toward the end edge, which is the left in an RTL page.
export default function BarChartHorizontalExample() {
  return (
    <BarChart
      data={data}
      x="browser"
      series={[{ key: "share", label: "الحصة" }]}
      orientation="horizontal"
      format={(value) => `${value}%`}
      axisFormat={(value) => `${value}%`}
      cap={4}
      aria-label="حصة المتصفحات"
    />
  );
}
