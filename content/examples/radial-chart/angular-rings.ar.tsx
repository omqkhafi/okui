import {
  ChartStatFlow,
  RadialAxis,
  RadialCenter,
  RadialChart,
  RadialLegend,
  RadialRingBar,
  type RadialSeries,
} from "@/components/okui/radial-chart";

type Device = {
  device: string;
  capacity: number;
  photos: number;
  apps: number;
  documents: number;
  system: number;
};

const series: RadialSeries[] = [
  { dataKey: "photos", label: "الصور" },
  { dataKey: "apps", label: "التطبيقات" },
  { dataKey: "documents", label: "المستندات" },
  { dataKey: "system", label: "النظام" },
];

// One ring per device, innermost first. Values are the percent of the device's capacity (in GB).
const chartData: Device[] = [
  { device: "الهاتف", capacity: 256, photos: 46.1, apps: 21.1, documents: 3.5, system: 8.6 },
  { device: "الحاسوب", capacity: 1024, photos: 20.7, apps: 16.4, documents: 23, system: 7.2 },
  { device: "السحابة", capacity: 2048, photos: 41.3, apps: 0, documents: 20.1, system: 0 },
];

const percentUsed = (d: Device) => d.photos + d.apps + d.documents + d.system;
const totalCapacity = chartData.reduce((total, d) => total + d.capacity, 0);
const overallUsed =
  chartData.reduce((total, d) => total + percentUsed(d) * d.capacity, 0) / totalCapacity;

// `orientation="angular"` turns each datum into a ring and sweeps its value along the arc. `startAngle` and
// `endAngle` make it a semicircle, and the stage is cropped to the half disc. `RadialRingBar` stacks each
// device's content types end to end.
export default function RadialChartAngularRingsExample() {
  return (
    <RadialChart
      data={chartData}
      xDataKey="device"
      series={series}
      orientation="angular"
      startAngle={-90}
      endAngle={90}
      maxValue={100}
      ringGap={0.18}
      aria-label="المساحة المستخدمة في كل جهاز حسب نوع المحتوى"
    >
      <RadialAxis
        showCircle={false}
        valueTicks={[0, 25, 50, 75, 100]}
        valueTickFormat={(v) => `${v}%`}
      />
      <RadialRingBar cornerRadius={3} segmentGap={3} />
      <RadialCenter className="-translate-y-[30%]">
        {({ datum }) => {
          const device = datum as Device | null;
          return (
            <ChartStatFlow
              value={device ? percentUsed(device) : overallUsed}
              formatOptions={{ maximumFractionDigits: 0 }}
              suffix="%"
              label={device ? `${device.device}: المستخدم` : "المستخدم عبر الأجهزة"}
            />
          );
        }}
      </RadialCenter>
      <RadialLegend className="mt-8" showValues={false} />
    </RadialChart>
  );
}
