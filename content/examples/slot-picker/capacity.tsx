import { SlotPicker, type SlotPickerDay } from "@/components/okui/slot-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

const times = ["10:00", "11:00", "12:00", "13:00"];
const left = [5, 3, 1, 0];
const days: SlotPickerDay[] = Array.from({ length: 7 }, (_, index) => ({
  date: `2026-12-${String(16 + index).padStart(2, "0")}`,
  slots: times.map((time, at) => ({ time, available: left[(index + at) % 4]!, capacity: 5 })),
}));

// With `capacity` a time draws a bar of the places left, red when a third or less is left. A time
// with none left says it is full and cannot be chosen.
export default function SlotPickerCapacityExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <SlotPicker
      onValueChange={outcome} // @outcome
      days={days}
      defaultDay="2026-12-16"
    />
  );
}
