import { DatePicker } from "@/components/okui/date-picker";

const PRESETS = [
  { label: "End of the year", value: "2026-12-31" },
  { label: "New Year", value: "2027-01-01" },
];

export default function DatePickerPresetsOwnExample() {
  return <DatePicker presets={PRESETS} aria-label="Date" />;
}
