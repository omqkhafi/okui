import { Gauge } from "@/components/okui/gauge-chart";

// A gauge on a card of its own.
export default function GaugeChartSurfaceExample() {
  return (
    <div className="mx-auto w-full max-w-sm">
      <Gauge
        value={82}
        centerValue={82}
        suffix="%"
        defaultLabel="Service health"
        arcStyle="solid"
        arcThickness={0.05}
        inactiveFillOpacity={0.6}
        minWidth={0}
        surface
      />
    </div>
  );
}
