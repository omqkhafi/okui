// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartMarkers, type ChartMarker } from "@/components/okui/chart-annotations";
import { Icon } from "@/components/okui/icon";
import { Line, LineChart } from "@/components/okui/line-chart";
import { BugIcon } from "@/lib/okui/icons/bug";
import { MegaphoneIcon } from "@/lib/okui/icons/megaphone";
import { RocketIcon } from "@/lib/okui/icons/rocket";
import { StarIcon } from "@/lib/okui/icons/star";
import { TagIcon } from "@/lib/okui/icons/tag";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

const middle = new Date(Date.UTC(2026, 0, 14));

const markers: ChartMarker[] = [
  // With `href`, pressing the badge goes to an address.
  {
    date: new Date(Date.UTC(2026, 0, 6)),
    icon: <Icon icon={RocketIcon} size={16} />,
    title: "v2.0 Launch",
    description: "Major release with new features",
    href: "https://example.com/releases",
    target: "_blank",
  },
  // Three markers of one day: the badge shows a count and fans out under the pointer.
  {
    date: middle,
    icon: <Icon icon={MegaphoneIcon} size={16} />,
    title: "Marketing Push",
  },
  { date: middle, icon: <Icon icon={BugIcon} size={16} />, title: "Bug Fix" },
  { date: middle, icon: <Icon icon={TagIcon} size={16} />, title: "Pricing change" },
  // A badge in a color of its own.
  {
    date: new Date(Date.UTC(2026, 0, 23)),
    icon: <Icon icon={StarIcon} size={16} />,
    title: "Release",
    description: "Version 2.1 shipped",
    color: "color-mix(in oklab, var(--chart-2) 35%, var(--popover))",
  },
];

export default function ChartMarkersRichExample() {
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
