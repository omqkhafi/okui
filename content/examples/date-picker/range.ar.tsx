import { DatePicker } from "@/components/okui/date-picker";

export default function DatePickerRangeExample() {
  return (
    <DatePicker
      mode="range"
      defaultValue={["2026-11-12", "2026-11-18"]}
      aria-label="تاريخ الوصول"
      endLabel="تاريخ المغادرة"
    />
  );
}
