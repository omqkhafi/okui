import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateInvalidExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DateInput
      onValueChange={outcome} // @outcome
      aria-label="التاريخ"
      defaultValue="2026-11-02"
      error="الحجز ممتلئ في هذا اليوم."
    />
  );
}
