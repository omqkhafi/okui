import { Calendar } from "@/components/okui/calendar";

export default function CalendarWeekStartExample() {
  return (
    <Calendar
      className="rounded-xl border border-border p-3"
      weekStartsOn={6}
      defaultValue="2026-11-12"
    />
  );
}
