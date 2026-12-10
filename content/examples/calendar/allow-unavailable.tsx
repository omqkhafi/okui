import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

// A range may hold unavailable days between its ends when `allowUnavailable` is set, such as a
// weekend a stay passes over. Without it, the days past the first unavailable one cannot end it.
export default function CalendarAllowUnavailableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      className="rounded-xl border border-border p-3"
      mode="range"
      allowUnavailable
      defaultMonth="2026-11"
      defaultValue={["2026-11-12", "2026-11-17"]}
      unavailable={{ weekday: [0, 6] }}
    />
  );
}
