import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerRangeLimitsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      mode="range"
      minDays={2}
      maxDays={5}
      aria-label="تاريخ الوصول"
      endLabel="تاريخ المغادرة"
    />
  );
}
