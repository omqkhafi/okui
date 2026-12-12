import {
  ChartStatFlow,
  RadialArea,
  RadialAxis,
  RadialCenter,
  RadialChart,
  RadialLine,
  RadialScrubber,
  radialSeriesColor,
  type RadialSeries,
} from "@/components/okui/radial-chart";

const series: RadialSeries[] = [{ dataKey: "temp", label: "٢٠٢٦" }];

const noise = (i: number, seed: number) =>
  0.5 + 0.28 * Math.sin(i * 0.83 + seed * 5.1) + 0.22 * Math.sin(i * 0.21 + seed * 2.3);

// One datum per day of the year, °F. `temp` is null after today (day 160), `avg` is the normal mean, `min` and
// `max` the normal range, and `minmin` and `maxmax` the record extremes.
const TODAY = 160;
const days = Array.from({ length: 365 }, (_, i) => {
  const avg = 57.5 + 6.5 * Math.sin(((i - 110) / 365) * 2 * Math.PI);
  return {
    date: Date.UTC(2026, 0, 1 + i),
    temp: i <= TODAY ? Math.round((avg + (noise(i / 4, 4) - 0.5) * 8) * 10) / 10 : null,
    avg: Math.round(avg * 10) / 10,
    min: Math.round((avg - 7) * 10) / 10,
    max: Math.round((avg + 7) * 10) / 10,
    minmin: Math.round(avg - 17 - noise(i, 6) * 3),
    maxmax: Math.round(avg + 16 + noise(i, 7) * 6),
  };
});

const color = radialSeriesColor(series[0], 0);
const todayIndex = days.findLastIndex((d) => d.temp !== null);
const dayFormat = new Intl.DateTimeFormat("ar-u-ca-gregory-nu-latn", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

// With `angleType="time"` each datum is a day and `RadialAxis` draws the months. `valueKeys` pulls the record
// extremes into the shared scale, `minValue="auto"` maps the coldest record to the base, and two banded areas
// draw the record and normal ranges for the whole year. `trackNow` rests the scrubber on today.
export default function RadialChartTimeAxisExample() {
  return (
    <RadialChart
      angleType="time"
      data={days}
      xDataKey="date"
      series={series}
      trackNow
      valueKeys={["minmin", "maxmax"]}
      minValue="auto"
      maxValue="auto"
      niceValues={false}
      aria-label="درجة الحرارة اليومية في سان فرانسيسكو هذا العام مقابل المعدل والأرقام القياسية"
    >
      <RadialAxis showCircle={false} valueTicks={4} valueTickFormat={(v) => `${v}°ف`} />
      <RadialArea
        dataKey="maxmax"
        baseDataKey="minmin"
        color={color}
        fillOpacity={0.14}
        rampFrom={1}
        stroke="none"
        curve="linear"
      />
      <RadialArea
        dataKey="max"
        baseDataKey="min"
        color={color}
        fillOpacity={0.28}
        rampFrom={1}
        stroke="none"
        curve="linear"
      />
      <RadialLine dataKey="temp" strokeWidth={1.5} />
      <RadialScrubber variant="gradient" />
      <RadialCenter>
        {({ index }) => {
          const day = days[index ?? todayIndex];
          if (!day) return null;
          return (
            <ChartStatFlow
              value={day.temp ?? day.avg}
              label={day.temp === null ? "المتوسط المعتاد" : dayFormat.format(day.date)}
              suffix="°ف"
              formatOptions={{ maximumFractionDigits: 1 }}
            />
          );
        }}
      </RadialCenter>
    </RadialChart>
  );
}
