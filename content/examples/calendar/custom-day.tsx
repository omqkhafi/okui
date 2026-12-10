import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

const priceOf = (date: string) => 80 + ((Number(date.slice(8)) * 7) % 5) * 10;

export default function CalendarCustomDayExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      className="rounded-xl border border-border p-3"
      size="lg"
      defaultValue="2026-11-12"
      renderDay={(day) => (
        <span className="flex flex-col items-center gap-0.5 leading-none">
          <span>{day.label}</span>
          {day.outside ? null : (
            <span className="text-[0.625rem] opacity-70">{priceOf(day.date)}</span>
          )}
        </span>
      )}
    />
  );
}
