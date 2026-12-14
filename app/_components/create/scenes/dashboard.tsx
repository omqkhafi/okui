// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Avatar } from "@/components/okui/avatar";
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
import { Pagination } from "@/components/okui/pagination";
import { Segmented } from "@/components/okui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Toaster, useToaster } from "@/components/okui/toast";
import { BagIcon } from "@/lib/okui/icons/bag";
import { BellIcon } from "@/lib/okui/icons/bell";
import { ChartLineIcon } from "@/lib/okui/icons/chart-line";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { HomeIcon } from "@/lib/okui/icons/home";
import { MenuIcon } from "@/lib/okui/icons/menu";
import { MoreHorizontalIcon } from "@/lib/okui/icons/more-horizontal";
import { PackageIcon } from "@/lib/okui/icons/package";
import { SettingsIcon } from "@/lib/okui/icons/settings";
import { UsersIcon } from "@/lib/okui/icons/users";

import type { Content } from "../../../_lib/create-content";
import { fillText } from "../../../_lib/create-content";

type C = Content["dashboard"];

const NAV_ICONS = [HomeIcon, BagIcon, UsersIcon, PackageIcon, ChartLineIcon];
const REVENUE = [38, 44, 41, 52, 49, 58, 55, 63, 60, 71, 68, 82];
const PAGE_SIZE = 5;
const STATUS_TONE = { paid: "success", pending: "warning", refunded: "secondary" } as const;

/** An app shell with a sidebar, a header, key figures, a chart, and a table of orders that can be filtered. */
export default function DashboardScene({ c }: { c: C }) {
  const toast = useToaster();
  const [range, setRange] = useState("year");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const o = c.orders;

  const rows = o.rows.filter(
    (row) =>
      (status === "all" || row.status === status) &&
      row.customer.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const shown = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const bars = range === "year" ? REVENUE : REVENUE.slice(6);
  const months = range === "year" ? c.chart.months : c.chart.months.slice(6);
  const chosen = selected.filter((id) => shown.some((row) => row.id === id));

  function clear() {
    setQuery("");
    setStatus("all");
    setPage(1);
  }

  return (
    <div className="flex min-h-[46rem] bg-background text-foreground">
      <div className="hidden w-56 shrink-0 flex-col gap-4 border-e border-border p-3 @4xl:flex">
        <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-semibold">
          <span className="size-6 rounded-(--ok-radius-control) bg-primary" aria-hidden="true" />
          {c.brand}
        </div>
        <nav aria-label={c.brand} className="flex flex-col gap-1">
          {c.nav.map((item, index) => (
            <Button
              key={item.id}
              variant={index === 0 ? "secondary" : "ghost"}
              className="justify-start"
              aria-current={index === 0 ? "page" : undefined}
            >
              <Icon icon={NAV_ICONS[index]!} />
              {item.label}
            </Button>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <Button variant="ghost" className="justify-start">
            <Icon icon={SettingsIcon} />
            {c.settings}
          </Button>
          <div className="flex items-center gap-2 border-t border-border px-2 pt-3">
            <Avatar name={c.user.name} />
            <span className="flex min-w-0 flex-col text-sm leading-tight">
              <span className="truncate font-medium">{c.user.name}</span>
              <span className="truncate text-xs text-muted-foreground">{c.user.email}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b border-border px-4 py-3 @2xl:px-6">
          <Menu onAction={() => {}}>
            <MenuTrigger
              render={
                <Button variant="ghost" size="icon" className="@4xl:hidden" aria-label={c.menu} />
              }
            >
              <Icon icon={MenuIcon} />
            </MenuTrigger>
            <MenuContent>
              {c.nav.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.label}
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>
          <h2 className="text-base font-semibold">{c.title}</h2>
          <div className="ms-auto flex items-center gap-2">
            <Input
              type="search"
              aria-label={c.search}
              placeholder={c.search}
              className="hidden w-56 @2xl:block"
            />
            <Button variant="ghost" size="icon" aria-label={c.notifications} className="relative">
              <Icon icon={BellIcon} />
              <Badge aria-hidden="true" className="absolute -top-1 -end-1">
                3
              </Badge>
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast(c.exportTitle, { description: c.exportText })}
            >
              <Icon icon={DownloadIcon} />
              {c.export}
            </Button>
          </div>
        </header>

        <div className="flex flex-col gap-4 p-4 @2xl:gap-6 @2xl:p-6">
          <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4 @2xl:gap-4">
            {c.stats.map((stat) => (
              <Card key={stat.label} size="sm">
                <CardHeader>
                  <CardDescription>{stat.label}</CardDescription>
                  <CardTitle as="h3" className="text-2xl tabular-nums">
                    {stat.value}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <Badge variant={stat.tone === "secondary" ? "secondary" : stat.tone}>
                    {stat.delta}
                  </Badge>
                  {c.since}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem] @2xl:gap-6">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <CardTitle as="h3">{c.chart.title}</CardTitle>
                    <CardDescription>{c.chart.note}</CardDescription>
                  </div>
                  <Segmented
                    size="sm"
                    aria-label={c.chart.title}
                    value={range}
                    onValueChange={(next) => next && setRange(next)}
                    options={[
                      { value: "year", label: c.chart.ranges.year },
                      { value: "half", label: c.chart.ranges.half },
                    ]}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div
                  dir="ltr"
                  role="img"
                  aria-label={c.chart.title}
                  className="flex h-48 items-end gap-2"
                >
                  {bars.map((value, index) => (
                    <div
                      key={index}
                      className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2"
                    >
                      <div
                        data-bar=""
                        className="w-full rounded-t-(--ok-radius-control-sm) bg-(--chart-1)"
                        style={{ height: `${value}%` }}
                      />
                      <span className="truncate text-center text-[0.6875rem] text-muted-foreground">
                        {months[index]}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle as="h3">{c.recent.title}</CardTitle>
                <CardDescription>{c.recent.note}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {c.recent.people.map((person) => (
                  <div key={person.email} className="flex items-center gap-3">
                    <Avatar name={person.name} />
                    <span className="flex min-w-0 flex-1 flex-col text-sm leading-tight">
                      <span className="truncate font-medium">{person.name}</span>
                      <span className="truncate text-xs text-muted-foreground">{person.email}</span>
                    </span>
                    <span className="text-sm font-medium tabular-nums" dir="ltr">
                      {person.amount}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle as="h3">{o.title}</CardTitle>
              <CardDescription>{o.note}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="search"
                  aria-label={o.search}
                  placeholder={o.search}
                  value={query}
                  onValueChange={(value) => {
                    setQuery(value);
                    setPage(1);
                  }}
                  className="w-full @2xl:w-64"
                />
                <Select
                  value={status}
                  onValueChange={(value) => {
                    setStatus(String(value));
                    setPage(1);
                  }}
                >
                  <SelectTrigger aria-label={o.status} className="w-40" />
                  <SelectContent>
                    <SelectItem value="all">{o.allStatuses}</SelectItem>
                    <SelectItem value="paid">{o.statuses.paid}</SelectItem>
                    <SelectItem value="pending">{o.statuses.pending}</SelectItem>
                    <SelectItem value="refunded">{o.statuses.refunded}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {shown.length === 0 ? (
                <EmptyState variant="outline">
                  <EmptyStateMedia />
                  <EmptyStateTitle>{o.empty.title}</EmptyStateTitle>
                  <EmptyStateDescription>{o.empty.text}</EmptyStateDescription>
                  <EmptyStateActions>
                    <EmptyStateAction variant="secondary" onClick={clear}>
                      {o.empty.action}
                    </EmptyStateAction>
                  </EmptyStateActions>
                </EmptyState>
              ) : (
                <CheckboxGroup
                  aria-label={o.title}
                  value={chosen}
                  onValueChange={setSelected}
                  allValues={shown.map((row) => row.id)}
                >
                  <div className="overflow-x-auto rounded-(--ok-radius-control) border border-border">
                    <table aria-label={o.title} className="w-full text-sm">
                      <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                        <tr>
                          <th scope="col" className="w-10 px-3 py-2.5 text-start">
                            <Checkbox parent aria-label={o.columns.select} />
                          </th>
                          <th scope="col" className="px-3 py-2.5 text-start font-medium">
                            {o.columns.order}
                          </th>
                          <th scope="col" className="px-3 py-2.5 text-start font-medium">
                            {o.columns.customer}
                          </th>
                          <th scope="col" className="px-3 py-2.5 text-start font-medium">
                            {o.columns.status}
                          </th>
                          <th
                            scope="col"
                            className="hidden px-3 py-2.5 text-start font-medium @2xl:table-cell"
                          >
                            {o.columns.date}
                          </th>
                          <th scope="col" className="px-3 py-2.5 text-end font-medium">
                            {o.columns.amount}
                          </th>
                          <th scope="col" className="w-10 px-2 py-2.5">
                            <span className="sr-only">{o.columns.actions}</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {shown.map((row) => (
                          <tr
                            key={row.id}
                            data-selected={chosen.includes(row.id) || undefined}
                            className="border-b border-border last:border-b-0 hover:bg-muted/50 data-selected:bg-muted"
                          >
                            <td className="px-3 py-2">
                              <Checkbox value={row.id} aria-label={`${row.id} ${row.customer}`} />
                            </td>
                            <td className="px-3 py-2 font-medium tabular-nums" dir="ltr">
                              {row.id}
                            </td>
                            <td className="px-3 py-2">{row.customer}</td>
                            <td className="px-3 py-2">
                              <Badge variant={STATUS_TONE[row.status as keyof typeof STATUS_TONE]}>
                                {o.statuses[row.status as keyof typeof o.statuses]}
                              </Badge>
                            </td>
                            <td className="hidden px-3 py-2 text-muted-foreground @2xl:table-cell">
                              {row.date}
                            </td>
                            <td className="px-3 py-2 text-end tabular-nums" dir="ltr">
                              {row.amount}
                            </td>
                            <td className="px-2 py-1">
                              <Menu
                                onAction={(value) =>
                                  value === "copy" && toast(o.copied, { description: row.id })
                                }
                              >
                                <MenuTrigger
                                  render={
                                    <Button
                                      variant="ghost"
                                      size="icon-sm"
                                      aria-label={`${o.columns.actions}: ${row.id}`}
                                    />
                                  }
                                >
                                  <Icon icon={MoreHorizontalIcon} />
                                </MenuTrigger>
                                <MenuContent>
                                  <MenuItem value="view">{o.menu.view}</MenuItem>
                                  <MenuItem value="copy">{o.menu.copy}</MenuItem>
                                  <MenuItem value="refund">{o.menu.refund}</MenuItem>
                                </MenuContent>
                              </Menu>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CheckboxGroup>
              )}

              {shown.length > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {fillText(o.selected, { count: chosen.length, total: shown.length })}
                  </p>
                  <Pagination
                    aria-label={o.title}
                    pageCount={pageCount}
                    page={current}
                    onPageChange={setPage}
                    steps="both"
                    compact="narrow"
                    variant="secondary"
                  />
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster toaster={toast} />
    </div>
  );
}
