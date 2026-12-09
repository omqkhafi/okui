"use client";

import { useState } from "react";

import { DateInput } from "@/components/okui/date-input";

export default function InputDateValueExample() {
  const [date, setDate] = useState<string | null>("2026-11-02");
  return (
    <div className="flex flex-col items-start gap-2">
      <DateInput aria-label="تاريخ الاستحقاق" value={date} onValueChange={setDate} />
      <output dir="ltr" className="text-sm text-muted-foreground">
        {date ?? "…"}
      </output>
    </div>
  );
}
