"use client";

import { createCalendarController } from "@ui-sdk/react/calendar";
import { useState } from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

// A controller sets the value, turns the month and moves focus from outside the calendar.
export default function CalendarControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [calendar] = useState(() => createCalendarController());
  const choose = (date: string) => {
    calendar.setValue(date);
    calendar.focus(date);
  };
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => choose("2026-12-25")}>
          عيد الميلاد
        </Button>
        <Button variant="outline" size="sm" onClick={() => choose("2026-11-12")}>
          العودة إلى الثاني عشر
        </Button>
        <Button variant="outline" size="sm" onClick={() => calendar.next()}>
          الشهر التالي
        </Button>
      </div>
      <Calendar
        onValueChange={outcome} // @outcome
        className="rounded-xl border border-border p-3"
        controller={calendar}
        defaultMonth="2026-11"
        defaultValue="2026-11-12"
      />
    </div>
  );
}
