import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemHebrewExample() {
  return (
    <Calendar
      calendar="hebrew"
      aria-label="التقويم العبري"
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
