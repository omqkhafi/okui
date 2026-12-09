import { Calendar } from "@/components/okui/calendar";

export default function CalendarReadOnlyExample() {
  return (
    <Calendar className="rounded-xl border border-border p-3" readOnly defaultValue="2026-11-12" />
  );
}
