import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";

const data: RingData[] = [
  { label: "البريد", value: 42, maxValue: 100 },
  { label: "التواصل", value: 28, maxValue: 100 },
  { label: "مباشر", value: 18, maxValue: 100 },
  { label: "أخرى", value: 12, maxValue: 100 },
];

// Rings with no color of their own take their place in the palette, chart-1 to chart-5.
export default function RingChartChannelsExample() {
  return (
    <RingChart data={data} size={280} strokeWidth={14} aria-label="الزيارات حسب القناة">
      {data.map((item, i) => (
        <Ring index={i} key={item.label} />
      ))}
      <RingCenter defaultLabel="القنوات" />
    </RingChart>
  );
}
