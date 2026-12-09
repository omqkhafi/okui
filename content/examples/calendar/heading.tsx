import { Calendar } from "@/components/okui/calendar";

export default function CalendarHeadingExample() {
  return (
    <Calendar
      className="rounded-xl border border-border p-3"
      selects={false}
      defaultValue="2026-11-12"
    />
  );
}
