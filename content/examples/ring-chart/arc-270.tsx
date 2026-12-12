import {
  Ring,
  RingCenter,
  RingChart,
  RingGrid,
  RingLabels,
  type RingData,
} from "@/components/okui/ring-chart";

const data: RingData[] = [
  { label: "Move", value: 420, maxValue: 600 },
  { label: "Exercise", value: 24, maxValue: 30 },
  { label: "Stand", value: 9, maxValue: 12 },
];

// A three-quarter arc from 6 o'clock to 3 o'clock. The labels sit in the open quarter, each at the start of its ring.
export default function RingChartArc270Example() {
  return (
    <RingChart
      data={data}
      size={320}
      startAngle={-Math.PI}
      endAngle={Math.PI / 2}
      aria-label="Daily activity rings"
    >
      <RingGrid />
      {data.map((item, index) => (
        <Ring index={index} key={item.label} />
      ))}
      <RingLabels colorByRing />
      <RingCenter defaultLabel="Activity" />
    </RingChart>
  );
}
