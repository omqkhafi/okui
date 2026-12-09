"use client";

import { useState } from "react";

import { DatePicker } from "@/components/okui/date-picker";

export default function DatePickerValueExample() {
  const [date, setDate] = useState<string | null>("2026-11-02");
  return (
    <div className="flex flex-col items-start gap-2">
      <DatePicker
        aria-label="تاريخ الاستحقاق"
        value={date}
        onValueChange={(next) => setDate(typeof next === "string" ? next : null)}
      />
      <output dir="ltr" className="text-sm text-muted-foreground">
        {date ?? "…"}
      </output>
    </div>
  );
}
