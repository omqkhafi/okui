import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";

const data: RingData[] = [
  { label: "Email", value: 42, maxValue: 100 },
  { label: "Social", value: 28, maxValue: 100 },
  { label: "Direct", value: 18, maxValue: 100 },
  { label: "Other", value: 12, maxValue: 100 },
];

// A chart is transparent: it takes the page behind it. `surface` draws it on a card, with a border, a fill and room around it.
export default function RingChartSurfaceExample() {
  return (
    <RingChart surface data={data} size={280} strokeWidth={14} aria-label="Traffic by channel">
      {data.map((item, i) => (
        <Ring index={i} key={item.label} />
      ))}
      <RingCenter defaultLabel="Channels" />
    </RingChart>
  );
}
