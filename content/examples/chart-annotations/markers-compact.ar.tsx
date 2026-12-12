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
    date: new Date(Date.UTC(2026, 0, 6)),
    icon: <Icon icon={RocketIcon} size={12} />,
    title: "إطلاق الإصدار 2.0",
  },
  {
    date: new Date(Date.UTC(2026, 0, 14)),
    icon: <Icon icon={MegaphoneIcon} size={12} />,
    title: "حملة تسويقية",
  },
  {
    date: new Date(Date.UTC(2026, 0, 23)),
    icon: <Icon icon={BugIcon} size={12} />,
    title: "إصلاح خلل",
  },
];

// Small badges with no line down to the axis and no entrance of their own.
export default function ChartMarkersCompactExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <ChartMarkers items={markers} size={20} showLines={false} animate={false} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
