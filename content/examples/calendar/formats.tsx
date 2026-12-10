import { Calendar } from "@/components/okui/calendar";

// A compact calendar: two-letter weekdays and short month names. Screen readers still hear the
// full names.
export default function CalendarFormatsExample() {
  return (
    <Calendar
      className="rounded-xl border border-border p-3"
      size="sm"
      selects={false}
      weekdayFormat="two-letter"
      monthFormat="short"
      defaultMonth="2026-11"
      defaultValue="2026-11-12"
    />
  );
}
