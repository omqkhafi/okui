import { Gauge } from "@/components/okui/gauge-chart";

// The figure under the middle of the track.
export default function GaugeChartLinearLabelExample() {
  return (
    <Gauge
      orientation="linear"
      value={72}
      centerValue={428_000}
      defaultLabel="معدل الإيراد السنوي"
      labelPlacement="bottom"
      labelAlign="center"
      totalNotches={72}
      spacing={0}
      notchCornerRadius={3}
      inactiveFillOpacity={0.4}
      useGradient
    />
  );
}
