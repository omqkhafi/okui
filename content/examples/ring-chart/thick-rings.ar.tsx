import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";

const data: RingData[] = [
  { label: "الإيرادات", value: 85000, maxValue: 100000 },
  { label: "المصروفات", value: 62000, maxValue: 100000 },
  { label: "الربح", value: 23000, maxValue: 100000 },
];

// A wider stroke with a larger gap between the rings, and the total written as money.
export default function RingChartThickRingsExample() {
  return (
    <RingChart data={data} size={300} strokeWidth={18} ringGap={8} aria-label="المالية">
      {data.map((item, index) => (
        <Ring key={item.label} index={index} />
      ))}
      <RingCenter defaultLabel="الإجمالي" formatOptions={{ notation: "compact" }} prefix="$" />
    </RingChart>
  );
}
