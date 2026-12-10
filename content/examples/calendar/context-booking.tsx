"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Calendar, type CalendarProps } from "@/components/okui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

const TODAY = "2026-11-02";
// Booked nights cannot be chosen, and a stay cannot cross them.
const BOOKED = [{ from: "2026-11-09", to: "2026-11-11" }, "2026-11-20", "2026-11-21"];

const dayOfWeek = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
// Friday and Saturday nights cost more.
const priceOf = (date: string) => ([5, 6].includes(dayOfWeek(date)) ? 140 : 95);
const nightsBetween = (start: string, end: string) =>
  Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000);
const short = (date: string) =>
  new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

// A stay picker: the range is the stay, each day shows its price, and the summary under it counts
// the nights and adds them up.
export default function CalendarContextBookingExample() {
  const [value, setValue] = useState<CalendarProps["value"]>(null);
  const [booked, setBooked] = useState(false);
  const stay = Array.isArray(value) && value.length === 2 ? (value as [string, string]) : null;
  const nights = stay ? nightsBetween(stay[0], stay[1]) : 0;
  const total = stay
    ? Array.from({ length: nights }, (_, night) =>
        priceOf(new Date(Date.parse(stay[0]) + night * 86_400_000).toISOString().slice(0, 10)),
      ).reduce((sum, price) => sum + price, 0)
    : 0;
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle as="h3">Choose your stay</CardTitle>
        <CardDescription>Prices are per night. Crossed-out days are booked.</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Calendar
          size="lg"
          mode="range"
          today={TODAY}
          min={TODAY}
          minDays={2}
          unavailable={BOOKED}
          defaultMonth="2026-11"
          value={value}
          onValueChange={(next) => {
            setValue(next);
            setBooked(false);
          }}
          renderDay={(day) => (
            <span className="flex flex-col items-center gap-0.5 leading-none">
              <span>{day.label}</span>
              {day.outside || day.unavailable ? null : (
                <span className="text-[0.625rem] opacity-70">{priceOf(day.date)}</span>
              )}
            </span>
          )}
        />
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {stay
            ? `${short(stay[0])} to ${short(stay[1])}, ${nights} ${nights === 1 ? "night" : "nights"}, ${total} in total`
            : "Choose a check-in and a check-out day."}
        </p>
        <Button disabled={!stay} onClick={() => setBooked(true)}>
          {booked ? "Reserved" : "Reserve"}
        </Button>
      </CardFooter>
    </Card>
  );
}
