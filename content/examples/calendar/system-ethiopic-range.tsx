import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemEthiopicRangeExample() {
  return (
    <Calendar
      calendar="ethiopic"
      aria-label="Ethiopic calendar"
      mode="range"
      className="rounded-xl border border-border p-3"
      defaultValue={["2026-11-12", "2026-11-18"]}
    />
  );
}
