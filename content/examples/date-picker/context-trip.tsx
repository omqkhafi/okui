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
import { DatePicker } from "@/components/okui/date-picker";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const TODAY = "2026-11-02";

const cities = [
  { value: "riyadh", label: "Riyadh" },
  { value: "dubai", label: "Dubai" },
  { value: "muscat", label: "Muscat" },
  { value: "cairo", label: "Cairo" },
  { value: "amman", label: "Amman" },
  { value: "doha", label: "Doha" },
];

const guests = ["1", "2", "3", "4", "5", "6"].map((count) => ({
  value: count,
  label: count === "1" ? "1 guest" : `${count} guests`,
}));

// Two shortcuts of the booker's own: dates that are not today, so the built-in ones do not fit.
const presets = [
  { label: "This weekend", value: ["2026-11-05", "2026-11-07"] as [string, string] },
  { label: "Next week", value: ["2026-11-09", "2026-11-13"] as [string, string] },
];

// A trip search: a city that is typed for, dates as a range that cannot start in the past or cross
// the nights the hotel is full, and a guest count.
export default function DatePickerContextTripExample() {
  const outcome = useOutcome(); // @outcome
  const [result, setResult] = useState("");
  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setResult(
            `${cities.find((city) => city.value === data.get("city"))?.label}, ${String(data.get("from"))} to ${String(data.get("to"))}, ${String(data.get("guests"))} guests`,
          );
        }}
      >
        <CardHeader>
          <CardTitle as="h3">Find a stay</CardTitle>
          <CardDescription>Search hotels by city and dates.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="city">
              <FieldLabel>Where to?</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                combobox
                required
                fullWidth
                items={cities}
                placeholder="Search cities"
              >
                <SelectTrigger />
                <SelectContent />
              </Select>
            </Field>
            <Field>
              <FieldLabel>Dates</FieldLabel>
              <DatePicker
                onValueChange={(value) => outcome(value, "Check-in")} // @outcome
                mode="range"
                startName="from"
                endName="to"
                required
                clearable
                today={TODAY}
                min={TODAY}
                minDays={2}
                maxDays={14}
                unavailable={{ from: "2026-11-16", to: "2026-11-18" }}
                presets={presets}
                aria-label="Check-in"
                endLabel="Check-out"
              />
              <FieldDescription>Hotels are full from 16 to 18 November.</FieldDescription>
            </Field>
            <Field name="guests">
              <FieldLabel>Guests</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select 2")} // @outcome
                fullWidth
                items={guests}
                defaultValue="2"
              >
                <SelectTrigger />
                <SelectContent />
              </Select>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-3">
          <Button type="submit">Search stays</Button>
          {result ? <p className="text-sm text-muted-foreground">{result}</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
