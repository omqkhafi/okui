import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemHijriRangeExample() {
  return (
    <Calendar
      calendar="hijri"
      aria-label="التقويم الهجري"
      mode="range"
      className="rounded-xl border border-border p-3"
      defaultValue={["2026-11-12", "2026-11-18"]}
    />
  );
}
