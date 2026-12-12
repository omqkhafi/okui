"use client";

import { useState } from "react";

import { DatePicker } from "@/components/okui/date-picker";
import { useEffect } from "react"; // @outcome
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerValueExample() {
  const [date, setDate] = useState<string | null>("2026-11-02");
  const outcome = useOutcome(); // @outcome
  useEffect(() => outcome(date), [date, outcome]); // @outcome
  return (
    <div className="flex flex-col items-start gap-2">
      <DatePicker
        aria-label="تاريخ الاستحقاق"
        value={date}
        onValueChange={(next) => setDate(typeof next === "string" ? next : null)}
      />
    </div>
  );
}
