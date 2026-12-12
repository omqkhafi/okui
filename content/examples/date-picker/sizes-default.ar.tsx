import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerSizeDefaultExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      size="default"
      aria-label="التاريخ"
      defaultValue="2026-11-02"
    />
  );
}
