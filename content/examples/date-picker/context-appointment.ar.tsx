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
          setBooked(`${String(data.get("date"))} الساعة ${String(data.get("time"))}`);
        }}
        onChange={() => setBooked(undefined)}
      >
        <CardHeader>
          <CardTitle as="h3">احجز زيارة</CardTitle>
          <CardDescription>نؤكد الحجز بالبريد خلال ساعة.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="patient">
              <FieldLabel>اسم المريض</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                required
                autoComplete="name"
              />
              <FieldError />
            </Field>
            <Field>
              <FieldLabel>التاريخ</FieldLabel>
              <DatePicker
                onValueChange={(value) => outcome(value, "date")} // @outcome
                name="date"
                required
                today={TODAY}
                min="2026-11-03"
                max="2027-02-02"
                unavailable={{ weekday: [5, 6] }}
              />
              <FieldDescription>نعمل من الأحد إلى الخميس.</FieldDescription>
            </Field>
            <Field name="time">
              <FieldLabel>الوقت</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                required
                fullWidth
                items={times}
                placeholder="اختر وقتًا"
              >
                <SelectTrigger />
                <SelectContent />
              </Select>
              <FieldError />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-3">
          <Button type="submit">احجز الموعد</Button>
          {booked ? (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              تم الحجز في <bdi>{booked}</bdi>
            </p>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}
