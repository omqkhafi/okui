"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A range sends its two ends under their own names, here `from` and `to`.
export default function DatePickerFormRangeExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState("");
  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSent(`${String(data.get("from"))} to ${String(data.get("to"))}`);
      }}
    >
      <DatePicker
        onValueChange={outcome} // @outcome
        mode="range"
        startName="from"
        endName="to"
        required
        aria-label="Check-in"
        endLabel="Check-out"
      />
      <Button type="submit">Send</Button>
      <output dir="ltr" className="text-sm text-muted-foreground">
        {sent || "…"}
      </output>
    </form>
  );
}
