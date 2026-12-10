"use client";

import { useState } from "react";

import { DateInput } from "@/components/okui/date-input";
import { useEffect } from "react"; // @outcome
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateValueExample() {
  const [date, setDate] = useState<string | null>("2026-11-02");
  const outcome = useOutcome(); // @outcome
  useEffect(() => outcome(date), [date, outcome]); // @outcome
  return (
    <div className="flex flex-col items-start gap-2">
      <DateInput aria-label="تاريخ الاستحقاق" value={date} onValueChange={setDate} />
    </div>
  );
}
