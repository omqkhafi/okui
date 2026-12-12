"use client";

import * as React from "react";

import { BarChart } from "@/components/okui/bar-chart";
import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";

// Each service by how much of its error budget it gained or spent, the least first.
const services = [
  { service: "Export", change: -82 },
  { service: "Queue", change: -56 },
  { service: "Reports", change: -37 },
  { service: "Alerts", change: -16 },
  { service: "Files", change: -9 },
  { service: "Sync", change: 8 },
  { service: "Mail", change: 18 },
  { service: "Media", change: 21 },
  { service: "Chat", change: 36 },
  { service: "Profile", change: 51 },
  { service: "Billing", change: 55 },
  { service: "Analytics", change: 58 },
  { service: "Maps", change: 69 },
  { service: "Payments", change: 71 },
  { service: "Search", change: 75 },
  { service: "Storage", change: 85 },
  { service: "Gateway", change: 89 },
  { service: "Auth", change: 92 },
];

const TIERS = [
  { label: "Healthy", color: "var(--color-emerald-400)", from: 30 },
  { label: "At risk", color: "var(--color-amber-400)", from: 0 },
  { label: "Exhausted", color: "var(--color-red-400)", from: -Infinity },
];

const tierOf = (change: number) => TIERS.findIndex((tier) => change >= tier.from);
const counts = TIERS.map((_, tier) => services.filter((row) => tierOf(row.change) === tier).length);
const signed = (value: number) => `${value > 0 ? "+" : ""}${value}%`;
const bars = services.map((row) => ({ ...row, color: TIERS[tierOf(row.change)]!.color }));

// Lollipops colored by tier. Pointing at a tier of the legend dims the services outside it.
export default function BarChartErrorBudgetExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <BarChart
        data={bars}
        x="service"
        series={[{ key: "change", label: "Budget change", colorKey: "color" }]}
        variant="lollipop"
        format={signed}
        axisFormat={signed}
        margin={{ top: 20, start: 48 }}
        axes={{ category: false }}
        dimRow={(row) => hovered !== null && tierOf(Number(row.change)) !== hovered}
        aria-label="Error budget change by service"
      />
      <ChartLegend
        items={TIERS.map((tier, index) => ({
          label: tier.label,
          value: counts[index]!,
          color: tier.color,
        }))}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
        className="flex-row flex-wrap justify-center gap-4"
      >
        <ChartLegendItem className="flex items-center gap-2">
          <ChartLegendMarker />
          <ChartLegendLabel />
          <ChartLegendValue />
        </ChartLegendItem>
      </ChartLegend>
    </div>
  );
}
