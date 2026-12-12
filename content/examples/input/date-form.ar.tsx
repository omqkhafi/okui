"use client";

import { useState } from "react";

import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateFormExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState("");
  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("date")));
      }}
    >
      <DateInput
        onValueChange={outcome} // @outcome
        name="date"
        required
        aria-label="التاريخ"
      />
      <button type="submit" className="rounded-md border border-border px-3 py-1.5 text-sm">
        إرسال
      </button>
      <output dir="ltr" className="text-sm text-muted-foreground">
        {sent || "…"}
      </output>
    </form>
  );
}
