"use client";

import { useState } from "react";

import { Calendar, type CalendarProps } from "@/components/okui/calendar";
import { useEffect } from "react"; // @outcome
import { useOutcome } from "@/docs/outcome"; // @outcome

type Value = CalendarProps["value"];

export default function CalendarControlledExample() {
  const [value, setValue] = useState<Value>("2026-11-12");
  const [month, setMonth] = useState("2026-11");
  const outcome = useOutcome(); // @outcome
  useEffect(() => outcome(value, "value"), [value, outcome]); // @outcome
  useEffect(() => outcome(month, "month"), [month, outcome]); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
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
    </div>
  );
}
