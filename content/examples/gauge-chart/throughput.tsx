import { Gauge } from "@/components/okui/gauge-chart";

// No track: a sector, a thin ring, a ruler in tonnes, a needle and a disc round the figure.
export default function GaugeChartThroughputExample() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Gauge
        arcStyle="none"
        centerDisc
        centerValue={518}
        defaultLabel="tonnes per day"
        formatOptions={{ maximumFractionDigits: 0 }}
        needle={{ variant: "triangle", tip: "outer", length: 0.62, width: 8 }}
        progressRing={{ color: "#38bdf8" }}
        ruler={{ ticks: 16, majorEvery: 2, labels: { min: 0, max: 800 } }}
        sector={{ color: "#38bdf8" }}
        value={(518 / 800) * 100}
        minWidth={0}
      />
    </div>
  );
}
