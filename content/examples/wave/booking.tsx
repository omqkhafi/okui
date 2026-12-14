"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Wave } from "@/components/okui/wave";
import { CalendarIcon } from "@/lib/okui/icons/calendar";

const TIMES = ["10:00", "11:30", "14:00", "16:30"];

// Corner to corner, from the time that was picked.
export default function WaveBookingExample() {
  const [time, setTime] = useState<string>();

  return (
    <Card className="w-full max-w-sm py-0">
      <Wave screen={time ?? "times"} type="diagonal" tone="forest">
        <div className="flex min-h-56 flex-col gap-4 p-6">
          <p className="flex items-center gap-2 font-semibold">
            <Icon icon={CalendarIcon} />
            Tuesday, 3 March
          </p>
          {time ? (
            <>
              <p role="status" className="text-3xl font-semibold tabular-nums">
                {time}
              </p>
              <p className="text-muted-foreground">
                Booked with Dr. Huda. A reminder comes an hour before.
              </p>
              <Button
                variant="ghost"
                className="mt-auto self-end"
                onClick={() => setTime(undefined)}
              >
                Change time
              </Button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {TIMES.map((value) => (
                <Button key={value} variant="secondary" size="xl" onClick={() => setTime(value)}>
                  {value}
                </Button>
              ))}
            </div>
          )}
        </div>
      </Wave>
    </Card>
  );
}
