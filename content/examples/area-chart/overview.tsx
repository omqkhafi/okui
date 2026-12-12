import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, Legend, XAxis } from "@/components/okui/chart";
import { ChartMarkers } from "@/components/okui/chart-annotations";
import { Icon } from "@/components/okui/icon";
import { MegaphoneIcon } from "@/lib/okui/icons/megaphone";
import { RocketIcon } from "@/lib/okui/icons/rocket";

const days = Array.from({ length: 60 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(820 + 190 * Math.sin(index / 7) + index * 11),
  paid: Math.round(520 + 120 * Math.sin(index / 5 + 1) + index * 6),
  referral: Math.round(240 + 70 * Math.sin(index / 6 + 2) + index * 3),
}));

const markers = [
  {
    date: new Date(Date.UTC(2026, 0, 17)),
    icon: <Icon icon={RocketIcon} />,
    title: "Launch",
    description: "Version 2 went live.",
  },
  {
    date: new Date(Date.UTC(2026, 1, 12)),
    icon: <Icon icon={MegaphoneIcon} />,
    title: "Campaign",
    description: "The spring campaign began.",
  },
];

// Three layers in the palette, each a soft gradient that fades out at the bottom and toward both ends,
// under a thin bright line. The grid is dashed, the x axis has a few labels, and the dither on the
// last layer tells it apart without color.
export default function AreaChartOverviewExample() {
  return (
    <AreaChart
      data={days}
      palette="default"
      aria-label="Traffic by source"
      margin={{ top: 24, end: 16, bottom: 8, start: 16 }}
    >
      <Grid strokeDasharray="3 6" fadeEdges />
      <Area dataKey="organic" label="Organic" fadeBottom={90} fadeEdges strokeWidth={1.5} />
      <Area dataKey="paid" label="Paid" fadeBottom={90} fadeEdges strokeWidth={1.5} />
      <Area
        dataKey="referral"
        label="Referral"
        dither={{ cell: 2, relative: 1 }}
        fadeEdges
        strokeWidth={1.5}
      />
      <ChartMarkers items={markers} />
      <XAxis numTicks={5} />
      <ChartTooltip showDatePill />
      <Legend />
    </AreaChart>
  );
}
