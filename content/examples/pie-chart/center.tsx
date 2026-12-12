import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "Used", value: 62 },
  { label: "Free", value: 38 },
];

// `valueDisplay="percent"` reads the share of the hovered slice (100 at rest), with a `suffix` that defaults to `%`. A
// function as the child writes the centre yourself: it is called at rest and while a slice is hovered.
export default function PieChartCenterExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <PieChart data={data} size={220} innerRadius={74} cornerRadius={4} aria-label="Storage">
        {data.map((item, index) => (
          <PieSlice index={index} key={item.label} />
        ))}
        <PieCenter defaultLabel="Storage" valueDisplay="percent" />
      </PieChart>
      <PieChart data={data} size={220} innerRadius={74} cornerRadius={4} aria-label="Storage">
        {data.map((item, index) => (
          <PieSlice index={index} key={item.label} />
        ))}
        <PieCenter defaultLabel="Storage">
          {({ value, label, isHovered }) => (
            <div className="flex flex-col items-center gap-1 text-center">
              <span className="text-2xl font-semibold tabular-nums">{value} GB</span>
              <span className="text-xs text-muted-foreground">
                {isHovered ? label : "of 100 GB"}
              </span>
            </div>
          )}
        </PieCenter>
      </PieChart>
    </div>
  );
}
