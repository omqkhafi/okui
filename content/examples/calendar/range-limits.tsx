import { Calendar } from "@/components/okui/calendar";

export default function CalendarRangeLimitsExample() {
  return (
    <Calendar
      className="rounded-xl border border-border p-3"
      mode="range"
      minDays={2}
      maxDays={5}
      defaultMonth="2026-11"
    />
  );
}
