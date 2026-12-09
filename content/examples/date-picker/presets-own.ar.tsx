import { DatePicker } from "@/components/okui/date-picker";

const PRESETS = [
  { label: "نهاية العام", value: "2026-12-31" },
  { label: "رأس السنة", value: "2027-01-01" },
];

export default function DatePickerPresetsOwnExample() {
  return <DatePicker presets={PRESETS} aria-label="التاريخ" />;
}
