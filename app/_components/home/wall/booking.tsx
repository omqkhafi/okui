// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { SlotPicker, type SlotPickerDay } from "@/components/okui/slot-picker";
import { Wave } from "@/components/okui/wave";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";

import type { SceneProps } from "./scene";

const COPY = {
  en: {
    title: "Book a visit",
    doctor: "Dr. Huda Nasser",
    name: "Huda Nasser",
    booked: "You are booked",
    reminder: "A reminder comes an hour before.",
    change: "Change time",
    times: "Visit time",
  },
  ar: {
    title: "احجز زيارة",
    doctor: "د. هدى ناصر",
    name: "هدى ناصر",
    booked: "تم الحجز",
    reminder: "يصلك تذكير قبل الموعد بساعة.",
    change: "غيّر الوقت",
    times: "وقت الزيارة",
  },
} as const;

const TIMES = ["09:00", "10:30", "12:00", "14:30", "16:00", "17:30"];
const DAYS: SlotPickerDay[] = Array.from({ length: 5 }, (_, day) => ({
  date: `2027-01-${String(3 + day).padStart(2, "0")}`,
  slots: TIMES.map((time, at) => ({ time, available: (day * 2 + at) % 4, capacity: 3 })),
}));

export function BookingScene({ lang }: SceneProps) {
  const t = COPY[lang];
  const [slot, setSlot] = useState<string | null>(null);
  const when = slot
    ? new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn" : "en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      }).format(new Date(`${slot.slice(0, 10)}T00:00:00Z`))
    : "";
  return (
    <Card className="py-0">
      <Wave screen={slot ?? "pick"} type="diagonal">
        <div className="flex min-h-92 flex-col gap-4 py-6">
          <CardHeader>
            <CardTitle>{t.title}</CardTitle>
            <CardDescription>{t.doctor}</CardDescription>
          </CardHeader>
          {slot ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
              <Icon icon={CheckCircleIcon} size={40} className="text-success" />
              <p role="status" className="text-lg font-semibold">
                {t.booked}
              </p>
              <p className="text-3xl font-semibold tabular-nums">{slot.slice(11)}</p>
              <p className="text-muted-foreground">{when}</p>
              <Avatar size="lg" name={t.name} aria-hidden="true" />
              <p className="text-sm text-muted-foreground">{t.reminder}</p>
              <Button variant="ghost" onClick={() => setSlot(null)}>
                {t.change}
              </Button>
            </div>
          ) : (
            <div className="px-6">
              <SlotPicker
                aria-label={t.times}
                days={DAYS}
                locale={lang}
                pageSize={5}
                defaultDay={DAYS[1]!.date}
                value={slot}
                onValueChange={setSlot}
              />
            </div>
          )}
        </div>
      </Wave>
    </Card>
  );
}
