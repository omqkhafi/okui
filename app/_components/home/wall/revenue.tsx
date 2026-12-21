// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Area, AreaChart } from "@/components/okui/area-chart";
import { Badge } from "@/components/okui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { Segmented } from "@/components/okui/segmented";
import { Skeleton } from "@/components/okui/skeleton";

import type { SceneProps } from "./scene";

const COPY = {
  en: {
    title: "Revenue",
    currency: "SAR",
    range: "Range",
    ranges: { "7": "7 days", "30": "30 days", "90": "90 days" },
    now: "This period",
    before: "Last period",
  },
  ar: {
    title: "الإيرادات",
    currency: "ر.س",
    range: "المدة",
    ranges: { "7": "7 أيام", "30": "30 يومًا", "90": "90 يومًا" },
    now: "هذه المدة",
    before: "السابقة",
  },
} as const;

type Range = keyof (typeof COPY)["en"]["ranges"];

const RANGES: Record<Range, { total: number; change: string; seed: number }> = {
  "7": { total: 118400, change: "+4.1%", seed: 2.1 },
  "30": { total: 482900, change: "+12.4%", seed: 3.6 },
  "90": { total: 1394200, change: "+21.8%", seed: 5.3 },
};

// Long enough for the sweep to be seen once the plot has a size, then the chart's own entrance runs.
const LOADING_HOLD_MS = 1400;

// The same days on the server and in the browser: the numbers come from the index, not a clock.
function series(range: Range) {
  const { seed } = RANGES[range];
  const points = range === "7" ? 7 : range === "30" ? 30 : 45;
  return Array.from({ length: points }, (_, index) => ({
    date: new Date(Date.UTC(2026, 9, 1 + index * (range === "90" ? 2 : 1))),
    now: Math.round(
      900 + 260 * Math.sin(index / seed) + 140 * Math.sin(index / 1.7) + index * (600 / points),
    ),
    before: Math.round(760 + 180 * Math.sin(index / seed + 1.4) + index * (360 / points)),
  }));
}

/** Revenue on the home wall: the chart loads, then reveals the two periods. */
export function RevenueScene({ lang }: SceneProps) {
  const t = COPY[lang];
  const [range, setRange] = useState<Range>("30");
  const [status, setStatus] = useState<"loading" | "ready">("loading");
  const plot = useRef<HTMLDivElement>(null);
  const data = useMemo(() => series(range), [range]);
  const { total, change } = RANGES[range];
  const loading = status === "loading";

  useEffect(() => {
    const root = plot.current;
    if (!root) return;
    let hold = 0;
    let frame = 0;
    const arm = () => {
      if (!root.querySelector("[data-slot='chart-plot']")) {
        frame = requestAnimationFrame(arm);
        return;
      }
      hold = window.setTimeout(() => setStatus("ready"), LOADING_HOLD_MS);
    };
    frame = requestAnimationFrame(arm);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(hold);
    };
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardDescription>{t.title}</CardDescription>
        <CardTitle className="text-3xl tabular-nums">
          {loading ? (
            <Skeleton className="h-9 w-40" />
          ) : (
            <>
              {total.toLocaleString("en-US")}{" "}
              <span className="text-base font-medium text-muted-foreground">{t.currency}</span>
            </>
          )}
        </CardTitle>
        <CardAction>
          {loading ? (
            <Skeleton className="h-6 w-16" />
          ) : (
            <Badge variant="success" appearance="soft" dot>
              <span dir="ltr">{change}</span>
            </Badge>
          )}
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div ref={plot} className="revenue-plot">
          <AreaChart
            data={data}
            height={150}
            margin={{ top: 8, bottom: 24, start: 4, end: 4 }}
            status={status}
            loadingStyle="sweep"
            aria-label={t.title}
          >
            <Area dataKey="before" label={t.before} fillOpacity={0} strokeWidth={1} />
            <Area
              dataKey="now"
              label={t.now}
              dither={{ cell: 2, relative: 1 }}
              strokeWidth={1.75}
            />
            <XAxis numTicks={3} />
            <ChartTooltip />
          </AreaChart>
        </div>
        <Segmented
          size="sm"
          fullWidth
          aria-label={t.range}
          value={range}
          onValueChange={(value) => value && setRange(value as Range)}
          options={(Object.keys(t.ranges) as Range[]).map((value) => ({
            value,
            label: t.ranges[value],
          }))}
        />
      </CardContent>
    </Card>
  );
}
