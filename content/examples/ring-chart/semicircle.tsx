import { Ring, RingChart, RingGrid, RingLabels, type RingData } from "@/components/okui/ring-chart";

const data: RingData[] = [
  { label: "Move", value: 420, maxValue: 600 },
  { label: "Exercise", value: 24, maxValue: 30 },
  { label: "Stand", value: 9, maxValue: 12 },
];

// A half circle across the top. The labels run up the start edge, and the grid has three ticks.
export default function RingChartSemicircleExample() {
  return (
    <RingChart
      data={data}
      size={320}
      startAngle={-Math.PI / 2}
      endAngle={Math.PI / 2}
      aria-label="Daily activity rings"
    >
      <RingGrid ticks={[0, 0.5, 1]} />
      {data.map((item, index) => (
        <Ring index={index} key={item.label} />
      ))}
      <RingLabels />
    </RingChart>
  );
}
