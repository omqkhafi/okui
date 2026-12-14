"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { DatePicker } from "@/components/okui/date-picker";

// `open` and `onOpenChange` put the state of the calendar in your hands, so a button elsewhere can
// open it.
export default function DatePickerOpenExample() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <DatePicker open={open} onOpenChange={setOpen} aria-label="التاريخ" />
      <Button variant="secondary" onClick={() => setOpen((current) => !current)}>
        {open ? "إغلاق التقويم" : "فتح التقويم"}
      </Button>
    </div>
  );
}
