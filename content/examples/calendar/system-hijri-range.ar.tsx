import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemHijriRangeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      calendar="hijri"
      aria-label="التقويم الهجري"
      mode="range"
      defaultValue={["2026-11-12", "2026-11-18"]}
    />
  );
}
