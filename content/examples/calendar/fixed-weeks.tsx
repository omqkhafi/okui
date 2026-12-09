import { Calendar } from "@/components/okui/calendar";

export default function CalendarFixedWeeksExample() {
  return (
    <Calendar
      className="rounded-xl border border-border p-3"
      fixedWeeks
      showOutsideDays
      defaultMonth="2026-11"
    />
  );
}
