"use client";

import { useState } from "react";

import { Calendar, type CalendarProps } from "@/components/okui/calendar";

type Value = CalendarProps["value"];

export default function CalendarControlledExample() {
  const [value, setValue] = useState<Value>("2026-11-12");
  const [month, setMonth] = useState("2026-11");
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
          onClick={() => {
            setValue("2026-12-25");
            setMonth("2026-12");
          }}
        >
          عيد الميلاد
        </button>
        <button
          type="button"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
          onClick={() => setValue(null)}
        >
          مسح
        </button>
      </div>
      <Calendar
        className="rounded-xl border border-border p-3"
        value={value}
        onValueChange={setValue}
        month={month}
        onMonthChange={setMonth}
      />
      <output dir="ltr" className="text-sm text-muted-foreground">
        {String(value ?? "…")}
      </output>
    </div>
  );
}
