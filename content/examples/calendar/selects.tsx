import { Calendar } from "@/components/okui/calendar";

export default function CalendarSelectsExample() {
  return (
    <Calendar
      className="rounded-xl border border-border p-3"
      selects
      defaultMonth="1990-06"
      min="1920-01-01"
      max="2026-12-31"
    />
  );
}
