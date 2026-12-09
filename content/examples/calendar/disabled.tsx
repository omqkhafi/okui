import { Calendar } from "@/components/okui/calendar";

export default function CalendarDisabledExample() {
  return (
    <Calendar className="rounded-xl border border-border p-3" disabled defaultValue="2026-11-12" />
  );
}
