import { Calendar } from "@/components/okui/calendar";

export default function CalendarSizeDefaultExample() {
  return (
    <Calendar
      size="default"
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
