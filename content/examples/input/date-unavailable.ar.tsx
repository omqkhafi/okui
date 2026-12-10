import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateUnavailableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DateInput
      onValueChange={outcome} // @outcome
      aria-label="تاريخ التوصيل"
      defaultValue="2026-11-06"
      unavailable={{ weekday: [5, 6] }}
    />
  );
}
