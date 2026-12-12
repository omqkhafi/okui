import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemPersianExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      calendar="persian"
      aria-label="التقويم الفارسي"
      defaultValue="2026-11-12"
    />
  );
}
