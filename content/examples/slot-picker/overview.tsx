import { SlotPicker, type SlotPickerDay } from "@/components/okui/slot-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

const times = ["10:00", "11:00", "12:00", "13:00"];
const days: SlotPickerDay[] = Array.from({ length: 7 }, (_, index) => ({
  date: `2026-12-${String(16 + index).padStart(2, "0")}`,
  slots: times.map((time, at) => ({ time, available: ((index + at) % 4) + 1, capacity: 5 })),
}));

// The value is the day and the time together, "2026-12-16T10:00".
export default function SlotPickerOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <SlotPicker
      onValueChange={outcome} // @outcome
      days={days}
    />
  );
}
