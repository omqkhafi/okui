// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Checkbox, CheckboxGroup } from "@/components/okui/checkbox";
import {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/okui/empty-state";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { Meter } from "@/components/okui/meter";
import { Segmented } from "@/components/okui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Toaster, useToaster } from "@/components/okui/toast";
import { ChartLineIcon } from "@/lib/okui/icons/chart-line";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { MoreHorizontalIcon } from "@/lib/okui/icons/more-horizontal";
import { ZapIcon } from "@/lib/okui/icons/zap";
import { cn } from "@/lib/utils";

import type { Content } from "../../../_lib/create-content";
import { fillText } from "../../../_lib/create-content";

type C = Content["analytics"];
type RangeKey = "day" | "week" | "month";

const SERIES: Record<RangeKey, { revenue: readonly number[]; sessions: readonly number[] }> = {
  day: {
    revenue: [28, 36, 31, 44, 52, 48, 63, 71, 66, 78, 84, 92],
    sessions: [22, 30, 38, 42, 55, 60, 58, 68, 74, 72, 82, 88],
  },
  week: {
    revenue: [38, 44, 49, 46, 58, 64, 61, 74, 79, 85, 89, 96],
    sessions: [32, 40, 46, 52, 54, 66, 70, 75, 78, 82, 86, 93],
  },
  month: {
    revenue: [30, 34, 42, 48, 53, 59, 66, 70, 76, 82, 90, 98],
    sessions: [28, 35, 40, 45, 50, 58, 64, 69, 75, 80, 87, 94],
  },
};

const MATRIX = [
  1, 2, 3, 2, 4, 3, 2, 3, 4, 4, 3, 4, 2, 3, 2, 3, 3, 4, 3, 4, 3, 4, 4, 3, 1, 2, 4, 3, 2, 3, 4, 2, 4,
  3, 4, 4, 2, 1, 2, 3, 4, 3, 2, 3, 2, 4, 3, 4, 3, 2, 3, 4, 3, 4, 3, 4, 3, 3, 4, 3,
] as const;

const MATRIX_OPACITY = [
  "opacity-12",
  "opacity-25",
  "opacity-45",
  "opacity-70",
  "opacity-100",
] as const;

const STATUS_TONE = {
  ok: "success",
  warn: "warning",
  fail: "destructive",
} as const;

function buildSmoothPath(values: readonly number[], width: number, height: number, pad = 16) {
  const usableW = width - pad * 2;
  const usableH = height - pad * 2;
  const pts = values.map((v, i) => ({
    x: pad + (i / Math.max(1, values.length - 1)) * usableW,
    y: pad + (1 - v / 100) * usableH,
  }));
  const d = pts.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[i - 1]!;
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, "");
  const last = pts[pts.length - 1]!;
  const first = pts[0]!;
  const area = `${d} L ${last.x} ${height - pad} L ${first.x} ${height - pad} Z`;
  return { pts, d, area };
}

/** Analytics scene: live telemetry with interactive SVG area chart, health gauge, OKUI meters, and event stream. */
export default function AnalyticsScene({ c }: { c: C }) {
  const toast = useToaster();
  const [env, setEnv] = useState("prod");
  const [range, setRange] = useState<RangeKey>("week");
  const [series, setSeries] = useState<"revenue" | "sessions">("revenue");
  const [activeIdx, setActiveIdx] = useState<number>(11);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);

  const stats = c.metrics[range];
  const values = SERIES[range][series];
  const { pts, d, area } = buildSmoothPath(values, 720, 200, 22);
  const safeIdx = Math.min(activeIdx, values.length - 1);
  const activePt = pts[safeIdx]!;
  const activeVal = values[safeIdx] ?? 0;

  const trimmed = query.trim().toLowerCase();
  const rows = c.rows.filter(
    (r) =>
      (status === "all" || r.status === status) &&
      (!trimmed ||
        r.label.toLowerCase().includes(trimmed) ||
        r.region.toLowerCase().includes(trimmed) ||
        r.id.toLowerCase().includes(trimmed)),
  );
  const visibleIds = new Set(rows.map((r) => r.id));
  const chosen = selected.filter((id) => visibleIds.has(id));

  const healthScore = env === "prod" ? 96 : 89;
  const gaugeArc = 188.5;
  const gaugeOffset = gaugeArc * (1 - healthScore / 100);

  return (
    <div className="relative flex flex-col gap-5 bg-background p-4 text-foreground @2xl:p-7">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-(--ok-radius-control) bg-primary text-primary-foreground shadow-sm"
          >
            <Icon icon={ChartLineIcon} size={16} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight">{c.title}</h2>
              <Badge variant="success" className="gap-1.5">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                {c.uptime}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">{c.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            size="sm"
            aria-label={c.envLabel}
            value={env}
            onValueChange={(next) => next && setEnv(next)}
            options={[
              { value: "prod", label: c.envs.prod },
              { value: "staging", label: c.envs.staging },
            ]}
          />
          <Segmented
            size="sm"
            aria-label={c.rangeLabel}
            value={range}
            onValueChange={(next) => {
              if (next === "day" || next === "week" || next === "month") setRange(next);
            }}
            options={[
              { value: "day", label: c.ranges.day },
              { value: "week", label: c.ranges.week },
              { value: "month", label: c.ranges.month },
            ]}
          />
          <Button
            type="button"
            onClick={() => toast.success(c.exportedTitle, { description: c.exportedText })}
          >
            <Icon icon={DownloadIcon} size={15} />
            <span>{c.export}</span>
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2 @4xl:grid-cols-4">
        {stats.map((item) => (
          <Card key={item.label} size="sm">
            <CardContent className="flex flex-col gap-2.5">
              <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-bold tracking-tight tabular-nums" dir="ltr">
                  {item.value}
                </span>
                <Badge variant={item.tone === "secondary" ? "secondary" : item.tone}>
                  {item.delta}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-12">
        <Card className="@4xl:col-span-8">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline gap-2.5">
                  <CardTitle as="h3">{c.chartTitle}</CardTitle>
                  <span
                    className="rounded-(--ok-radius-control) bg-(--ok-fill-1) px-2 py-0.5 text-xs font-semibold tabular-nums"
                    dir="ltr"
                  >
                    {c.points[safeIdx]}:00 ·{" "}
                    {series === "revenue" ? `$${activeVal}k` : `${activeVal}k`}
                  </span>
                </div>
                <CardDescription>{c.chartNote}</CardDescription>
              </div>
              <Segmented
                size="sm"
                aria-label={c.chartTitle}
                value={series}
                onValueChange={(next) => {
                  if (next === "revenue" || next === "sessions") setSeries(next);
                }}
                options={[
                  { value: "revenue", label: c.chartSeries.revenue },
                  { value: "sessions", label: c.chartSeries.sessions },
                ]}
              />
            </div>
          </CardHeader>

          <CardContent className="pt-1">
            <div dir="ltr" role="img" aria-label={c.chartTitle} className="w-full">
              <svg viewBox="0 0 720 226" className="block w-full overflow-visible">
                <defs>
                  <linearGradient id="mizan-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[36, 84, 132, 178].map((y) => (
                  <line
                    key={y}
                    x1="22"
                    x2="698"
                    y1={y}
                    y2={y}
                    stroke="var(--ok-fill-2)"
                    strokeDasharray="4 4"
                  />
                ))}
                <path d={area} fill="url(#mizan-area)" />
                <path
                  d={d}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1={activePt.x}
                  x2={activePt.x}
                  y1={activePt.y}
                  y2={178}
                  stroke="var(--primary)"
                  strokeOpacity="0.3"
                  strokeDasharray="3 3"
                />
                {pts.map((pt, i) => {
                  const focused = i === safeIdx;
                  return (
                    <g
                      key={i}
                      data-point=""
                      onMouseEnter={() => setActiveIdx(i)}
                      onClick={() => setActiveIdx(i)}
                      className="cursor-pointer"
                    >
                      <circle cx={pt.x} cy={pt.y} r="16" fill="transparent" />
                      {focused && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="9"
                          fill="var(--primary)"
                          fillOpacity="0.16"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={focused ? 5 : 3}
                        fill={focused ? "var(--primary)" : "var(--card)"}
                        stroke="var(--primary)"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={214}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={focused ? 600 : 400}
                        fill={focused ? "var(--foreground)" : "var(--muted-foreground)"}
                      >
                        {c.points[i]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between @4xl:col-span-4">
          <CardHeader>
            <CardTitle as="h3">{c.healthTitle}</CardTitle>
            <CardDescription>{c.healthNote}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col items-center">
              <div className="relative flex w-44 flex-col items-center">
                <svg viewBox="0 0 160 92" className="w-full overflow-visible" aria-hidden="true">
                  <path
                    d="M 20 80 A 60 60 0 0 1 140 80"
                    fill="none"
                    stroke="var(--ok-fill-2)"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 20 80 A 60 60 0 0 1 140 80"
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={gaugeArc}
                    strokeDashoffset={gaugeOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="-mt-9 text-center">
                  <p className="text-3xl font-bold tracking-tight tabular-nums">{healthScore}</p>
                  <p className="text-[11px] text-muted-foreground">{c.scoreLabel}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3.5">
              {c.meters.map((m) => (
                <Meter
                  key={m.label}
                  label={m.label}
                  value={m.value}
                  tone={m.tone}
                  showValue
                  size="sm"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-12">
        <Card className="@4xl:col-span-5">
          <CardHeader>
            <CardTitle as="h3">{c.matrixTitle}</CardTitle>
            <CardDescription>{c.matrixNote}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div aria-hidden="true" className="grid grid-cols-12 gap-1.5">
              {MATRIX.map((level, i) => (
                <span
                  key={i}
                  className={cn(
                    "aspect-square rounded-(--ok-radius-control-xs) bg-primary",
                    MATRIX_OPACITY[level],
                  )}
                />
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              {c.regions.map((reg) => (
                <div key={reg.name} className="flex items-center gap-3 text-xs">
                  <span className="w-20 truncate font-medium">{reg.name}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-(--ok-fill-1)">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${reg.share * 2}%` }}
                    />
                  </div>
                  <span className="w-9 text-end font-semibold tabular-nums" dir="ltr">
                    {reg.share}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="@4xl:col-span-7">
          <CardHeader>
            <div className="flex flex-col gap-3 @xl:flex-row @xl:items-end @xl:justify-between">
              <div className="flex flex-col gap-1">
                <CardTitle as="h3">{c.eventsTitle}</CardTitle>
                <CardDescription>{c.eventsNote}</CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="search"
                  aria-label={c.search}
                  placeholder={c.search}
                  value={query}
                  onValueChange={setQuery}
                  className="w-full @sm:w-44"
                />
                <Select value={status} onValueChange={(next) => setStatus(String(next))}>
                  <SelectTrigger aria-label={c.statusLabel} className="w-32" />
                  <SelectContent>
                    <SelectItem value="all">{c.allStatuses}</SelectItem>
                    <SelectItem value="ok">{c.statuses.ok}</SelectItem>
                    <SelectItem value="warn">{c.statuses.warn}</SelectItem>
                    <SelectItem value="fail">{c.statuses.fail}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {rows.length === 0 ? (
              <EmptyState variant="soft">
                <EmptyStateMedia>
                  <Icon icon={ZapIcon} />
                </EmptyStateMedia>
                <EmptyStateTitle>{c.emptyTitle}</EmptyStateTitle>
                <EmptyStateDescription>{c.emptyText}</EmptyStateDescription>
                <EmptyStateActions>
                  <EmptyStateAction
                    variant="secondary"
                    onClick={() => {
                      setQuery("");
                      setStatus("all");
                    }}
                  >
                    {c.clearFilters}
                  </EmptyStateAction>
                </EmptyStateActions>
              </EmptyState>
            ) : (
              <CheckboxGroup
                aria-label={c.eventsTitle}
                value={chosen}
                onValueChange={setSelected}
                allValues={rows.map((r) => r.id)}
              >
                <div className="overflow-x-auto">
                  <table aria-label={c.eventsTitle} className="w-full text-sm">
                    <thead>
                      <tr className="bg-(--ok-fill-1) text-xs text-muted-foreground">
                        <th className="w-9 rounded-s-(--ok-radius-control) px-3 py-2 text-start">
                          <Checkbox parent aria-label={c.selectAll} />
                        </th>
                        <th className="px-3 py-2 text-start font-medium">{c.columns.id}</th>
                        <th className="hidden px-3 py-2 text-start font-medium @lg:table-cell">
                          {c.columns.region}
                        </th>
                        <th className="px-3 py-2 text-start font-medium">{c.columns.status}</th>
                        <th className="px-3 py-2 text-end font-medium">{c.columns.latency}</th>
                        <th className="w-9 rounded-e-(--ok-radius-control) px-2 py-2">
                          <span className="sr-only">{c.columns.actions}</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.id} className="transition-colors hover:bg-(--ok-fill-1)/70">
                          <td className="px-3 py-2.5">
                            <Checkbox value={row.id} aria-label={`${row.id} ${row.label}`} />
                          </td>
                          <td className="px-3 py-2.5">
                            <p className="text-xs font-semibold">{row.label}</p>
                            <p className="text-[11px] text-muted-foreground tabular-nums" dir="ltr">
                              {row.id}
                            </p>
                          </td>
                          <td className="hidden px-3 py-2.5 text-xs text-muted-foreground @lg:table-cell">
                            {row.region}
                          </td>
                          <td className="px-3 py-2.5">
                            <Badge variant={STATUS_TONE[row.status as keyof typeof STATUS_TONE]}>
                              {c.statuses[row.status as keyof typeof c.statuses]}
                            </Badge>
                          </td>
                          <td
                            className="px-3 py-2.5 text-end text-xs font-semibold tabular-nums"
                            dir="ltr"
                          >
                            {row.latency}
                          </td>
                          <td className="px-2 py-2 text-end">
                            <Menu
                              onAction={(v) =>
                                v === "copy" && toast(c.copied, { description: row.id })
                              }
                            >
                              <MenuTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={`${c.columns.actions}: ${row.id}`}
                                  />
                                }
                              >
                                <Icon icon={MoreHorizontalIcon} />
                              </MenuTrigger>
                              <MenuContent>
                                <MenuItem value="inspect">{c.actions.inspect}</MenuItem>
                                <MenuItem value="copy">{c.actions.copy}</MenuItem>
                                <MenuItem value="replay">{c.actions.replay}</MenuItem>
                              </MenuContent>
                            </Menu>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {chosen.length > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground tabular-nums">
                    {fillText(c.selected, { count: chosen.length, total: rows.length })}
                  </p>
                )}
              </CheckboxGroup>
            )}
          </CardContent>
        </Card>
      </div>

      <Toaster toaster={toast} />
    </div>
  );
}
