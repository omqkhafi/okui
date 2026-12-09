import { Calendar } from "@/components/okui/calendar";

export default function CalendarLimitsExample() {
  return (
    <Calendar
      className="rounded-xl border border-border p-3"
      defaultMonth="2026-11"
      min="2026-11-05"
      max="2026-11-25"
      unavailable={{ weekday: [5] }}
    />
  );
}
