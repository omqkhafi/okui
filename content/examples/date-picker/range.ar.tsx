import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerRangeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      mode="range"
      defaultValue={["2026-11-12", "2026-11-18"]}
      aria-label="تاريخ الوصول"
      endLabel="تاريخ المغادرة"
    />
  );
}
