import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateReadonlyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DateInput
      onValueChange={outcome} // @outcome
      readOnly
      aria-label="تاريخ التوقيع"
      defaultValue="2026-11-02"
    />
  );
}
