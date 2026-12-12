// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartMarkers, type ChartMarker } from "@/components/okui/chart-annotations";
import { Line, LineChart } from "@/components/okui/line-chart";
import { Bug01Icon, Megaphone01Icon, Rocket01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

const markers: ChartMarker[] = [
  {
    date: new Date(Date.UTC(2026, 0, 4)),
    icon: <HugeiconsIcon icon={Rocket01Icon} size={16} />,
    title: "إطلاق الإصدار 2.0",
    description: "إصدار رئيسي بمزايا جديدة",
    href: "https://example.com/releases",
    target: "_blank",
  },
  // Two markers of one day share a badge.
  {
    date: new Date(Date.UTC(2026, 0, 12)),
    icon: <HugeiconsIcon icon={Megaphone01Icon} size={16} />,
    title: "حملة تسويقية",
  },
  {
    date: new Date(Date.UTC(2026, 0, 12)),
    icon: <HugeiconsIcon icon={Bug01Icon} size={16} />,
    title: "إصلاح خلل",
  },
];

// The tooltip lists the markers of the point it is on.
export default function ChartMarkersUsageExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <ChartMarkers items={markers} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
