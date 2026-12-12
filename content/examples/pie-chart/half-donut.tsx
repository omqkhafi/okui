import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "Passed", value: 182 },
  { label: "Skipped", value: 14 },
  { label: "Failed", value: 9 },
];

// `startAngle` and `endAngle` cut the sweep short: from the left, over the top, to the right. In an RTL
// page the sweep is mirrored, so it starts at the right.
export default function PieChartHalfDonutExample() {
  return (
    <PieChart
      data={data}
      size={300}
      innerRadius={100}
      startAngle={-Math.PI / 2}
      endAngle={Math.PI / 2}
      padAngle={0.015}
      cornerRadius={4}
      className="-mb-24"
      aria-label="Test results"
    >
      {data.map((item, index) => (
        <PieSlice index={index} key={item.label} />
      ))}
      <PieCenter defaultLabel="Tests" className="-translate-y-8" />
    </PieChart>
  );
}
