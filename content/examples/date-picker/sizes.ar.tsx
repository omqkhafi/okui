import { DatePicker } from "@/components/okui/date-picker";

const SIZES = ["xs", "sm", "default", "lg", "xl", "2xl"] as const;

export default function DatePickerSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {SIZES.map((size) => (
        <DatePicker key={size} size={size} aria-label="التاريخ" defaultValue="2026-11-02" />
      ))}
    </div>
  );
}
