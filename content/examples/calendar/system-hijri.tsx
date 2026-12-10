import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemHijriExample() {
  return (
    <Calendar
      calendar="hijri"
      aria-label="Hijri calendar"
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
