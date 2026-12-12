import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

// `months` shows several months side by side under one heading.
export default function CalendarMonthsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      months={2}
      defaultMonth="2026-11"
      defaultValue="2026-11-12"
    />
  );
}
