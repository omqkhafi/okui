import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateLocaleEnUsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DateInput
      onValueChange={outcome} // @outcome
      aria-label="شهر ثم يوم ثم سنة"
      locale="en-US"
      defaultValue="2026-11-02"
    />
  );
}
