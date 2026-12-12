import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";

const data: RingData[] = [
  { label: "عضوي", value: 4250, maxValue: 5000 },
  { label: "مدفوع", value: 3120, maxValue: 5000 },
  { label: "البريد", value: 2100, maxValue: 5000 },
];

// The shortest chart: a ring for each row, and the total in the middle.
export default function RingChartUsageExample() {
  return (
    <RingChart data={data} size={300} aria-label="الجلسات حسب القناة">
      {data.map((item, index) => (
        <Ring key={item.label} index={index} />
      ))}
      <RingCenter defaultLabel="إجمالي الجلسات" />
    </RingChart>
  );
}
