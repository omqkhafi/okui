"use client";

import { useState } from "react";

import { DateInput } from "@/components/okui/date-input";

export default function InputDateFormExample() {
  const [sent, setSent] = useState("");
  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("date")));
      }}
    >
      <DateInput name="date" required aria-label="التاريخ" />
      <button type="submit" className="rounded-md border border-border px-3 py-1.5 text-sm">
        إرسال
      </button>
      <output dir="ltr" className="text-sm text-muted-foreground">
        {sent || "…"}
      </output>
    </form>
  );
}
