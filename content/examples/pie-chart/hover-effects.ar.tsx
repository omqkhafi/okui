import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "الشمال", value: 40 },
  { label: "الجنوب", value: 30 },
  { label: "الشرق", value: 20 },
  { label: "الغرب", value: 10 },
];

const effects = [
  { effect: "translate", glow: false },
  { effect: "grow", glow: false },
  { effect: "grow", glow: true },
  { effect: "none", glow: false },
] as const;

// `hoverEffect` is how a hovered slice answers: `translate` moves it out along its axis, `grow` lengthens its radius
// and `none` only fades the rest. `showGlow` adds a soft glow of the slice's color.
export default function PieChartHoverEffectsExample() {
  return (
    <div className="grid w-full grid-cols-2 gap-6 sm:grid-cols-4">
      {effects.map(({ effect, glow }) => (
        <div key={`${effect}-${glow}`} className="flex flex-col items-center gap-2">
          <PieChart data={data} size={140} hoverOffset={8} aria-label={`${effect}`}>
            {data.map((item, index) => (
              <PieSlice index={index} key={item.label} hoverEffect={effect} showGlow={glow} />
            ))}
          </PieChart>
          <span className="font-mono text-xs text-muted-foreground">
            {effect}
            {glow ? " + glow" : ""}
          </span>
        </div>
      ))}
    </div>
  );
}
