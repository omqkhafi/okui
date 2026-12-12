import { Button } from "@/components/okui/button";
import { SlotPicker, type SlotPickerDay } from "@/components/okui/slot-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

const times = ["10:00", "11:00", "12:00", "13:00"];
const days: SlotPickerDay[] = Array.from({ length: 7 }, (_, index) => ({
  date: `2026-12-${String(16 + index).padStart(2, "0")}`,
  slots: times.map((time, at) => ({ time, available: ((index + at) % 4) + 1, capacity: 5 })),
}));

// `name` submits the chosen time with the form, as the day and the time together.
export default function SlotPickerFormExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form
      className="flex w-full flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        outcome(Object.fromEntries(new FormData(event.currentTarget))); // @outcome
      }}
    >
      <SlotPicker name="visit" days={days} aria-label="موعد الزيارة" />
      <Button type="submit" className="self-start">
        احجز
      </Button>
    </form>
  );
}
