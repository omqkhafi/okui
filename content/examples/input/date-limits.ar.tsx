import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateLimitsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DateInput
      onValueChange={outcome} // @outcome
      aria-label="تاريخ الوصول"
      min="2026-01-01"
      max="2026-12-31"
      defaultValue="2027-03-15"
    />
  );
}
