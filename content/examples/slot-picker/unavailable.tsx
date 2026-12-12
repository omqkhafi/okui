import { SlotPicker, type SlotPickerDay } from "@/components/okui/slot-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

const times = ["10:00", "11:00", "12:00", "13:00"];
const days: SlotPickerDay[] = Array.from({ length: 7 }, (_, index) => ({
  date: `2026-12-${String(16 + index).padStart(2, "0")}`,
  // A day with no place left cannot be chosen.
  slots: times.map((time, at) => ({
    time,
    available: index === 1 || index === 4 ? 0 : (at % 3) + 1,
    capacity: 3,
  })),
}));

export default function SlotPickerUnavailableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <SlotPicker
      onValueChange={outcome} // @outcome
      days={days}
    />
  );
}
