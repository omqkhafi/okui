import { Gauge } from "@/components/okui/gauge-chart";

// The label above, below, before or after a linear track. Start and end follow the page.
export default function GaugeChartLabelPlacementExample() {
  return (
    <div className="flex w-full flex-col gap-8">
      {(["top", "bottom", "start", "end"] as const).map((placement) => (
        <Gauge
          key={placement}
          orientation="linear"
          value={64}
          centerValue={64}
          suffix="%"
          defaultLabel="التخزين المستخدم"
          labelPlacement={placement}
          labelAlign={placement === "bottom" ? "end" : "start"}
          totalNotches={48}
          spacing={20}
          notchCornerRadius={2}
          inactiveFillOpacity={0.6}
        />
      ))}
    </div>
  );
}
