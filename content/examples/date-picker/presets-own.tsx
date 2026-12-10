import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

const PRESETS = [
  { label: "End of the year", value: "2026-12-31" },
  { label: "New Year", value: "2027-01-01" },
];

export default function DatePickerPresetsOwnExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      presets={PRESETS}
      aria-label="Date"
    />
  );
}
