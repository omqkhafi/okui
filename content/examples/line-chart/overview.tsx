import { ChartTooltip, Grid, Legend, XAxis } from "@/components/okui/chart";
import { ChartMarkers } from "@/components/okui/chart-annotations";
import { Icon } from "@/components/okui/icon";
import { Line, LineChart } from "@/components/okui/line-chart";
import { BellRingIcon } from "@/lib/okui/icons/bell-ring";
import { FlagIcon } from "@/lib/okui/icons/flag";
import { MegaphoneIcon } from "@/lib/okui/icons/megaphone";
import { RocketIcon } from "@/lib/okui/icons/rocket";

const days = Array.from({ length: 60 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1900 + 420 * Math.sin(index / 7) + 190 * Math.sin(index / 2.3) + index * 9),
  signups: Math.round(
    980 + 260 * Math.sin(index / 6 + 1.2) + 120 * Math.cos(index / 3.1) + index * 5,
  ),
}));

const markers = [
  {
    date: new Date(Date.UTC(2026, 0, 12)),
    icon: <Icon icon={RocketIcon} />,
    title: "Release",
    description: "Version 2 shipped.",
  },
  {
    date: new Date(Date.UTC(2026, 0, 27)),
    icon: <Icon icon={MegaphoneIcon} />,
    title: "Campaign",
    description: "Spring campaign, three channels.",
    count: 3,
  },
  {
    date: new Date(Date.UTC(2026, 1, 14)),
    icon: <Icon icon={FlagIcon} />,
    title: "Milestone",
    description: "Fifty thousand visits in a week.",
  },
  {
    date: new Date(Date.UTC(2026, 1, 25)),
    icon: <Icon icon={BellRingIcon} />,
    title: "Press",
    description: "Two articles went live.",
    count: 2,
  },
];

// Two lines in two colors of the palette that fade out at both ends, a soft glow on the main one, a
// dashed grid that fades toward the edges, markers on dates that show in the tooltip, and a date pill.
export default function LineChartOverviewExample() {
  return (
    <LineChart
      data={days}
      aria-label="Traffic and signups"
      aspectRatio={2}
      palette="default"
      yDomain={[0, 3800]}
      margin={{ top: 8, bottom: 12, start: 24, end: 24 }}
    >
      <Grid fadeEdges strokeDasharray="3 5" />
      <Line
        dataKey="visits"
        label="Visits"
        fadeEdges
        glow
        strokeWidth={2.5}
        highlight={{ span: 2, fadeLength: 30 }}
      />
      <Line dataKey="signups" label="Signups" fadeEdges strokeWidth={2} />
      <XAxis numTicks={5} />
      <ChartMarkers items={markers} />
      <ChartTooltip showDatePill />
      <Legend />
    </LineChart>
  );
}
