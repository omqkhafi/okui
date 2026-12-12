import { SlotPicker, type SlotPickerDay } from "@/components/okui/slot-picker";

const times = ["10:00", "11:00", "12:00", "13:00"];
const days: SlotPickerDay[] = Array.from({ length: 7 }, (_, index) => ({
  date: `2026-12-${String(16 + index).padStart(2, "0")}`,
  slots: times.map((time, at) => ({ time, available: ((index + at) % 4) + 1, capacity: 5 })),
}));

export default function SlotPickerDisabledExample() {
  return <SlotPicker days={days} defaultValue="2026-12-17T11:00" disabled />;
}
