"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { SlotPicker, type SlotPickerDay } from "@/components/okui/slot-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

const times = ["10:00", "11:00", "12:00", "13:00"];
const days: SlotPickerDay[] = Array.from({ length: 14 }, (_, index) => ({
  date: `2026-12-${String(16 + index).padStart(2, "0")}`,
  slots: times.map((time, at) => ({ time, available: ((index + at) % 4) + 1, capacity: 5 })),
}));

// A visit booking: the button waits for a time, and the card says what was booked.
export default function SlotPickerContextExample() {
  const outcome = useOutcome(); // @outcome
  const [value, setValue] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle as="h3">احجز زيارة</CardTitle>
        <CardDescription>كل الأوقات بتوقيت الرياض (UTC+3).</CardDescription>
      </CardHeader>
      <CardContent>
        <SlotPicker
          onValueChange={(next) => {
            setValue(next);
            setBooked(false);
            outcome(next); // @outcome
          }}
          days={days}
          aria-label="موعد الزيارة"
        />
      </CardContent>
      <CardFooter className="gap-3">
        <Button disabled={!value} onClick={() => setBooked(true)}>
          تأكيد الحجز
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {booked ? `تم الحجز في ${value?.replace("T", " الساعة ")}.` : "اختر يومًا ووقتًا."}
        </p>
      </CardFooter>
    </Card>
  );
}
