"use client";

import { useState } from "react";

import { DatePicker } from "@/components/okui/date-picker";

export default function DatePickerFormExample() {
  const [sent, setSent] = useState("");
  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("date")));
      }}
    >
      <DatePicker name="date" required aria-label="Date" />
      <button type="submit" className="rounded-md border border-border px-3 py-1.5 text-sm">
        Send
      </button>
      <output dir="ltr" className="text-sm text-muted-foreground">
        {sent || "…"}
      </output>
    </form>
  );
}
