import { Calendar } from "@/components/okui/calendar";

// `months` shows several months side by side under one heading, so the selects are off.
export default function CalendarMonthsExample() {
  return (
    <Calendar
      className="rounded-xl border border-border p-3"
      months={2}
      defaultMonth="2026-11"
      defaultValue="2026-11-12"
    />
  );
}
