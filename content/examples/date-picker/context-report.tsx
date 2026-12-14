"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { DatePicker } from "@/components/okui/date-picker";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";

const TODAY = "2026-11-12";

const regions = [
  { value: "all", label: "All regions", weight: 1 },
  { value: "gulf", label: "Gulf", weight: 0.45 },
  { value: "levant", label: "Levant", weight: 0.3 },
  { value: "north-africa", label: "North Africa", weight: 0.25 },
];

const dayCount = (start: string, end: string) =>
  Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
const money = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });

// A report header: the built-in range shortcuts, a clear button, and a region. The figures below
// follow the range, so an empty field says what is missing instead of showing zeros.
export default function DatePickerContextReportExample() {
  const [range, setRange] = useState<[string, string] | null>(["2026-11-06", "2026-11-12"]);
  const [region, setRegion] = useState<string | null>("all");
  const weight = regions.find((item) => item.value === region)?.weight ?? 1;
  const days = range ? dayCount(range[0], range[1]) : 0;
  const orders = Math.round(days * 84 * weight);
  const revenue = orders * 46;
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <DatePicker
          mode="range"
          clearable
          presets
          today={TODAY}
          max={TODAY}
          value={range}
          onValueChange={(next) => setRange(Array.isArray(next) ? next : null)}
          aria-label="From"
          endLabel="To"
        />
        <Select items={regions} value={region} onValueChange={setRegion}>
          <SelectTrigger aria-label="Region" className="w-40" />
          <SelectContent />
        </Select>
        <Button variant="secondary" disabled={!range}>
          Export
        </Button>
      </div>
      {range ? (
        <dl className="grid grid-cols-3 gap-3">
          {[
            ["Days", String(days)],
            ["Orders", money.format(orders)],
            ["Revenue", money.format(revenue)],
          ].map(([name, figure]) => (
            <div key={name} className="rounded-xl border border-border p-4">
              <dt className="text-xs text-muted-foreground">{name}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">{figure}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          Choose a start and an end to see the report.
        </p>
      )}
    </div>
  );
}
