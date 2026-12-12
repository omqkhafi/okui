import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";

const data: RingData[] = [
  { label: "Organic", value: 4250, maxValue: 5000 },
  { label: "Paid", value: 3120, maxValue: 5000 },
  { label: "Email", value: 2100, maxValue: 5000 },
  { label: "Social", value: 1580, maxValue: 5000 },
];

// `lineCap="butt"` ends each arc square instead of round.
export default function RingChartFlatCapsExample() {
  return (
    <RingChart data={data} size={300} aria-label="Sessions by channel">
      {data.map((item, index) => (
        <Ring key={item.label} index={index} lineCap="butt" />
      ))}
      <RingCenter defaultLabel="Sessions" />
    </RingChart>
  );
}
