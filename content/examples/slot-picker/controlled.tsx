"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { SlotPicker, type SlotPickerDay } from "@/components/okui/slot-picker";
import { useEffect } from "react"; // @outcome
import { useOutcome } from "@/docs/outcome"; // @outcome

const times = ["10:00", "11:00", "12:00", "13:00"];
const days: SlotPickerDay[] = Array.from({ length: 7 }, (_, index) => ({
  date: `2026-12-${String(16 + index).padStart(2, "0")}`,
  slots: times.map((time, at) => ({ time, available: ((index + at) % 4) + 1, capacity: 5 })),
}));

export default function SlotPickerControlledExample() {
  const [value, setValue] = useState<string | null>("2026-12-17T11:00");
  const outcome = useOutcome(); // @outcome
  useEffect(() => outcome(value), [value, outcome]); // @outcome
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setValue("2026-12-16T10:00")}>
          First time
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setValue(null)}>
          Clear
        </Button>
      </div>
      <SlotPicker days={days} value={value} onValueChange={setValue} />
    </div>
  );
}
