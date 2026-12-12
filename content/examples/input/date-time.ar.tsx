import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateTimeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DateInput
      onValueChange={outcome} // @outcome
      aria-label="موعد المغادرة"
      granularity="minute"
      defaultValue="2026-11-02T14:30"
    />
  );
}
