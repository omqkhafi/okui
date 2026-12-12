import { Gauge } from "@/components/okui/gauge-chart";

const activeGradient = ["#a855f7", "#06b6d4"] as const;
const inactiveGradient = ["#334155", "#38bdf8"] as const;

// The lit notches and the track each run through a ramp of their own, on a dial and on a line.
export default function GaugeChartDualGradientsExample() {
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="w-full max-w-md">
        <Gauge
          activeGradient={activeGradient}
          inactiveGradient={inactiveGradient}
          useGradient
          centerValue={428_000}
          defaultLabel="معدل الإيراد السنوي"
          formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          inactiveFillOpacity={0.4}
          notchCornerRadius={7}
          spacing={0}
          startAngle={140}
          endAngle={400}
          value={66}
          minWidth={0}
        />
      </div>
      <Gauge
        orientation="linear"
        activeGradient={activeGradient}
        inactiveGradient={inactiveGradient}
        useGradient
        value={72}
        totalNotches={72}
        spacing={0}
        notchCornerRadius={3}
        notchLengthPercent={38}
        inactiveFillOpacity={0.4}
        aria-label="الحصة المستخدمة"
      />
    </div>
  );
}
