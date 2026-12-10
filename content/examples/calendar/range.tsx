import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarRangeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      className="rounded-xl border border-border p-3"
      mode="range"
      months={2}
      defaultValue={["2026-11-12", "2026-11-18"]}
    />
  );
}
