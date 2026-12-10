import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemBuddhistRangeExample() {
  return (
    <Calendar
      calendar="buddhist"
      aria-label="Buddhist calendar"
      mode="range"
      className="rounded-xl border border-border p-3"
      defaultValue={["2026-11-12", "2026-11-18"]}
    />
  );
}
