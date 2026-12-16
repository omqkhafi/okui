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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const TODAY = "2026-11-02";

const times = ["09:00", "09:30", "10:00", "11:30", "13:00", "15:30"].map((time) => ({
  value: time,
  label: time,
}));

// A clinic booking: the clinic is closed on Friday and Saturday, and a visit is booked at least a
// day ahead and within three months. A date that breaks a rule gets a message of its own.
export default function DatePickerContextAppointmentExample() {
  const outcome = useOutcome(); // @outcome
  const [booked, setBooked] = useState<string>();
  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setBooked(`${String(data.get("date"))} at ${String(data.get("time"))}`);
        }}
        onChange={() => setBooked(undefined)}
      >
        <CardHeader>
          <CardTitle as="h3">Book a visit</CardTitle>
          <CardDescription>We confirm by email within an hour.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="patient">
              <FieldLabel>Patient name</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                required
                autoComplete="name"
              />
              <FieldError />
            </Field>
            <Field>
              <FieldLabel>Date</FieldLabel>
              <DatePicker
                onValueChange={(value) => outcome(value, "date")} // @outcome
                name="date"
                required
                today={TODAY}
                min="2026-11-03"
                max="2027-02-02"
                unavailable={{ weekday: [5, 6] }}
              />
              <FieldDescription>Open Sunday to Thursday.</FieldDescription>
            </Field>
            <Field name="time">
              <FieldLabel>Time</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                required
                fullWidth
                items={times}
                placeholder="Choose a time"
              >
                <SelectTrigger />
                <SelectContent />
              </Select>
              <FieldError />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-3">
          <Button type="submit">Book appointment</Button>
          {booked ? (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              Booked for <bdi>{booked}</bdi>
            </p>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}
