import { DatePicker } from "@/components/okui/date-picker";

export default function DatePickerRangeLimitsExample() {
  return (
    <DatePicker
      mode="range"
      minDays={2}
      maxDays={5}
      aria-label="تاريخ الوصول"
      endLabel="تاريخ المغادرة"
    />
  );
}
