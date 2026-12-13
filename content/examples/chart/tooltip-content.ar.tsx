// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, ChartTooltipHeader, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
  pageviews: Math.round(3100 + 520 * Math.sin(index / 5 + 1) + index * 40),
}));

// `content` draws the whole panel. It takes the point, with its label, its row of data and its series.
export default function TooltipContentExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="users" label="المستخدمون" />
      <Line dataKey="pageviews" label="مشاهدات الصفحات" />
      <XAxis />
      <ChartTooltip
        content={(point) => {
          const users = Number(point.datum.users);
          const views = Number(point.datum.pageviews);
          return (
            <div className="flex min-w-44 flex-col gap-2 rounded-(--ok-radius-surface) border border-border bg-popover p-3 text-xs text-popover-foreground shadow-md">
              <ChartTooltipHeader className="text-sm">{point.label}</ChartTooltipHeader>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <span className="text-muted-foreground">المستخدمون</span>
                <span className="text-end tabular-nums">{users.toLocaleString("en-US")}</span>
                <span className="text-muted-foreground">المشاهدات</span>
                <span className="text-end tabular-nums">{views.toLocaleString("en-US")}</span>
                <span className="text-muted-foreground">المعدل</span>
                <span className="text-end tabular-nums">
                  <bdi dir="ltr">{(views / users).toFixed(2)}x</bdi>
                </span>
              </div>
            </div>
          );
        }}
      />
    </LineChart>
  );
}
