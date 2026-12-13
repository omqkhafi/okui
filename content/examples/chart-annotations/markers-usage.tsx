// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartMarkers, type ChartMarker } from "@/components/okui/chart-annotations";
import { Icon } from "@/components/okui/icon";
import { Line, LineChart } from "@/components/okui/line-chart";
import { BugIcon } from "@/lib/okui/icons/bug";
import { MegaphoneIcon } from "@/lib/okui/icons/megaphone";
import { RocketIcon } from "@/lib/okui/icons/rocket";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

const markers: ChartMarker[] = [
  {
    date: new Date(Date.UTC(2026, 0, 4)),
    icon: <Icon icon={RocketIcon} size={16} />,
    title: "v2.0 Launch",
    description: "Major release with new features",
    href: "https://example.com/releases",
    target: "_blank",
  },
  // Two markers of one day share a badge.
  {
    date: new Date(Date.UTC(2026, 0, 12)),
    icon: <Icon icon={MegaphoneIcon} size={16} />,
    title: "Marketing Push",
  },
  {
    date: new Date(Date.UTC(2026, 0, 12)),
    icon: <Icon icon={BugIcon} size={16} />,
    title: "Bug Fix",
  },
];

// The tooltip lists the markers of the point it is on.
export default function ChartMarkersUsageExample() {
  return (
    <LineChart data={days} aria-label="Traffic">
      <Grid />
      <Line dataKey="visits" label="Visits" />
      <ChartMarkers items={markers} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
