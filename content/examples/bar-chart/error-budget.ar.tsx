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
  { service: "التصدير", change: -82 },
  { service: "الطوابير", change: -56 },
  { service: "التقارير", change: -37 },
  { service: "الإشعارات", change: -16 },
  { service: "الملفات", change: -9 },
  { service: "المزامنة", change: 8 },
  { service: "البريد", change: 18 },
  { service: "الوسائط", change: 21 },
  { service: "الدردشة", change: 36 },
  { service: "الملفات الشخصية", change: 51 },
  { service: "الفوترة", change: 55 },
  { service: "التحليلات", change: 58 },
  { service: "الخرائط", change: 69 },
  { service: "المدفوعات", change: 71 },
  { service: "البحث", change: 75 },
  { service: "التخزين", change: 85 },
  { service: "الواجهة", change: 89 },
  { service: "الدخول", change: 92 },
];

const TIERS = [
  { label: "سليمة", color: "var(--color-emerald-400)", from: 30 },
  { label: "في خطر", color: "var(--color-amber-400)", from: 0 },
  { label: "مستنفدة", color: "var(--color-red-400)", from: -Infinity },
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
        series={[{ key: "change", label: "تغير الميزانية", colorKey: "color" }]}
        variant="lollipop"
        format={signed}
        axisFormat={signed}
        margin={{ top: 20, start: 48 }}
        axes={{ category: false }}
        dimRow={(row) => hovered !== null && tierOf(Number(row.change)) !== hovered}
        aria-label="تغير ميزانية الأخطاء حسب الخدمة"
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
