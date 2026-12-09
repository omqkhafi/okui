import { Calendar } from "@/components/okui/calendar";

export default function CalendarMultipleExample() {
  return (
    <Calendar
      className="rounded-xl border border-border p-3"
      mode="multiple"
      defaultValue={["2026-11-04", "2026-11-11", "2026-11-18"]}
    />
  );
}
