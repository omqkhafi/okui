import { DatePicker } from "@/components/okui/date-picker";

// The calendar's first day follows the language. `weekStartsOn` sets it, with 0 for Sunday, so a
// week that starts on Saturday is 6.
export default function DatePickerWeekStartExample() {
  return <DatePicker weekStartsOn={6} defaultValue="2026-11-12" aria-label="Date" />;
}
