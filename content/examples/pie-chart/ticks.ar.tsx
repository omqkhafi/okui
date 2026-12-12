import { PieCenter, PieChart, PieTicks } from "@/components/okui/pie-chart";

const data = [
  { label: "مباشر", value: 450 },
  { label: "عضوي", value: 325 },
  { label: "اجتماعي", value: 175 },
  { label: "إحالة", value: 150 },
  { label: "البريد", value: 100 },
];

// A ring of radial ticks in place of solid slices. Each slice owns a share of the ticks, and on mount they light up
// one after another like a gauge filling. `slice` extends all the ticks of the hovered slice; `tick` shoots out
// only the tick under the pointer, and lifts its neighbours a little, so a sweeping pointer leaves a trail.
export default function PieChartTicksExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-8 py-4 sm:grid-cols-2">
      <div className="mx-auto flex w-full max-w-[240px] flex-col items-center gap-2">
        <PieChart data={data} innerRadius={78} aria-label="الزيارات حسب المصدر">
          <PieTicks />
          <PieCenter defaultLabel="الزيارات" valueDisplay="percent" />
        </PieChart>
        <span className="font-mono text-xs text-muted-foreground">hoverEffect="slice"</span>
      </div>
      <div className="mx-auto flex w-full max-w-[240px] flex-col items-center gap-2">
        <PieChart data={data} innerRadius={78} aria-label="الزيارات حسب المصدر">
          <PieTicks hoverEffect="tick" />
          <PieCenter defaultLabel="الزيارات" valueDisplay="percent" />
        </PieChart>
        <span className="font-mono text-xs text-muted-foreground">hoverEffect="tick"</span>
      </div>
    </div>
  );
}
