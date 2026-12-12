import { Gauge } from "@/components/okui/gauge-chart";

// Glowing notches that turn red past the zone. 228 of 260 km/h is mapped onto 0 to 100.
export default function GaugeChartSpeedometerExample() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Gauge
        activeFill="#38bdf8"
        centerValue={228}
        defaultLabel="km/h"
        dots={{ color: "#ef4444", rings: 6 }}
        formatOptions={{ maximumFractionDigits: 0 }}
        glow
        inactiveFillOpacity={0.25}
        notchCornerRadius={1}
        notchLengthPercent={55}
        ruler={{ position: "outside", ticks: 26, majorEvery: 2, highlightActive: false }}
        spacing={35}
        totalNotches={90}
        value={(228 / 260) * 100}
        zoneDisplay="fill"
        zones={[{ from: 78, to: 100, color: "#ef4444" }]}
        minWidth={0}
      />
    </div>
  );
}
