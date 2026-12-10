import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerKeepOpenExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      closeOnSelect={false}
      aria-label="التاريخ"
    />
  );
}
