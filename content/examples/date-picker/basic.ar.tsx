import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      aria-label="التاريخ"
    />
  );
}
