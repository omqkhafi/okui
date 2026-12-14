"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Calendar } from "@/components/okui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

const TODAY = "2026-11-02";
const SLOTS = ["09:00", "10:30", "13:00", "14:30", "16:00"];
// The slots already taken on one day.
const TAKEN: Record<string, string[]> = { "2026-11-12": ["09:00", "13:00"] };

const long = (date: string) =>
  new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));

// A booking page: Friday, Saturday and the past are out, the chosen day opens its times, and the button
// says what it will confirm.
export default function CalendarContextScheduleExample() {
  const [date, setDate] = useState<string | null>("2026-11-12");
  const [time, setTime] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const taken = date ? (TAKEN[date] ?? []) : [];
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle as="h3">Book a 30 minute call</CardTitle>
        <CardDescription>Sunday to Thursday. Times are in your time zone.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-5">
        <Calendar
          today={TODAY}
          min={TODAY}
          unavailable={{ weekday: [5, 6] }}
          defaultMonth="2026-11"
          value={date}
          onValueChange={(next) => {
            setDate(typeof next === "string" ? next : null);
            setTime(null);
            setConfirmed(false);
          }}
        />
        {date ? (
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Times">
            {SLOTS.map((slot) => (
              <Button
                key={slot}
                size="sm"
                variant={time === slot ? "default" : "secondary"}
                aria-pressed={time === slot}
                disabled={taken.includes(slot)}
                onClick={() => {
                  setTime(slot);
                  setConfirmed(false);
                }}
              >
                {slot}
              </Button>
            ))}
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        <Button disabled={!date || !time} onClick={() => setConfirmed(true)}>
          {date && time ? `Confirm ${long(date)} at ${time}` : "Choose a day and a time"}
        </Button>
        {confirmed ? (
          <p className="text-center text-sm text-muted-foreground">You are booked. See you then.</p>
        ) : null}
      </CardFooter>
    </Card>
  );
}
