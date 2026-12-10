import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemBuddhistExample() {
  return (
    <Calendar
      calendar="buddhist"
      aria-label="Buddhist calendar"
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
