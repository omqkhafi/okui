import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";

const data: RingData[] = [
  { label: "البريد", value: 42, maxValue: 100 },
  { label: "التواصل", value: 28, maxValue: 100 },
  { label: "مباشر", value: 18, maxValue: 100 },
  { label: "أخرى", value: 12, maxValue: 100, color: "oklch(0.72 0.14 55)" },
];

// A ring without a `color` takes its place in `colors`, then in the palette. A ring can also bring a color of its own:
// any CSS color works, as does `chart-1` to `chart-5`.
export default function RingChartColorsExample() {
  return (
    <RingChart
      data={data}
      size={280}
      strokeWidth={14}
      colors={["oklch(0.7 0.16 25)", "oklch(0.72 0.12 200)", "oklch(0.7 0.15 150)"]}
      aria-label="الزيارات حسب القناة"
    >
      {data.map((item, i) => (
        <Ring index={i} key={item.label} />
      ))}
      <RingCenter defaultLabel="القنوات" />
    </RingChart>
  );
}
