import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "المستخدم", value: 62 },
  { label: "المتاح", value: 38 },
];

// `valueDisplay="percent"` reads the share of the hovered slice (100 at rest), with a `suffix` that defaults to `%`. A
// function as the child writes the centre yourself: it is called at rest and while a slice is hovered.
export default function PieChartCenterExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <PieChart data={data} size={220} innerRadius={74} cornerRadius={4} aria-label="التخزين">
        {data.map((item, index) => (
          <PieSlice index={index} key={item.label} />
        ))}
        <PieCenter defaultLabel="التخزين" valueDisplay="percent" />
      </PieChart>
      <PieChart data={data} size={220} innerRadius={74} cornerRadius={4} aria-label="التخزين">
        {data.map((item, index) => (
          <PieSlice index={index} key={item.label} />
        ))}
        <PieCenter defaultLabel="التخزين">
          {({ value, label, isHovered }) => (
            <div className="flex flex-col items-center gap-1 text-center">
              <span className="text-2xl font-semibold tabular-nums">{value} GB</span>
              <span className="text-xs text-muted-foreground">
                {isHovered ? label : "من 100 جيجابايت"}
              </span>
            </div>
          )}
        </PieCenter>
      </PieChart>
    </div>
  );
}
