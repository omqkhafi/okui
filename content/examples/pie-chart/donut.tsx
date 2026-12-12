import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "Direct", value: 320 },
  { label: "Organic", value: 280 },
  { label: "Referral", value: 190 },
  { label: "Social", value: 140 },
];

// `innerRadius` makes a donut, `padAngle` leaves a gap between slices and `cornerRadius` rounds them. The centre
// shows the total, and the figure and the label of the slice under the pointer while one is hovered.
export default function PieChartDonutExample() {
  return (
    <PieChart
      data={data}
      size={280}
      innerRadius={80}
      padAngle={0.02}
      cornerRadius={6}
      aria-label="Traffic by source"
    >
      {data.map((item, index) => (
        <PieSlice index={index} key={item.label} />
      ))}
      <PieCenter defaultLabel="Traffic" />
    </PieChart>
  );
}
