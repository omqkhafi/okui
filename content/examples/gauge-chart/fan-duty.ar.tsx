import { Gauge } from "@/components/okui/gauge-chart";

// A solid arc with an outside ruler, a red zone and a short needle.
export default function GaugeChartFanDutyExample() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Gauge
        activeFill="var(--foreground)"
        arcStyle="solid"
        centerValue={72}
        defaultLabel="نسبة التشغيل"
        formatOptions={{ maximumFractionDigits: 0 }}
        inactiveFillOpacity={0.6}
        needle={{ variant: "line", length: 0.22, width: 5 }}
        ruler={{ position: "outside", ticks: 20, majorEvery: 5, labels: "ends" }}
        value={72}
        zones={[{ from: 80, to: 100, color: "#ef4444" }]}
        minWidth={0}
      />
    </div>
  );
}
