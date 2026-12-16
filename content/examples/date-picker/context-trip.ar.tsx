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
  { value: "riyadh", label: "الرياض" },
  { value: "dubai", label: "دبي" },
  { value: "muscat", label: "مسقط" },
  { value: "cairo", label: "القاهرة" },
  { value: "amman", label: "عمّان" },
  { value: "doha", label: "الدوحة" },
];

const guests = ["1", "2", "3", "4", "5", "6"].map((count) => ({
  value: count,
  label: count === "1" ? "ضيف واحد" : `${count} ضيوف`,
}));

// Two shortcuts of the booker's own: dates that are not today, so the built-in ones do not fit.
const presets = [
  { label: "عطلة هذا الأسبوع", value: ["2026-11-05", "2026-11-07"] as [string, string] },
  { label: "الأسبوع القادم", value: ["2026-11-09", "2026-11-13"] as [string, string] },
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
            `${cities.find((city) => city.value === data.get("city"))?.label}، ${String(data.get("from"))} إلى ${String(data.get("to"))}، ${String(data.get("guests"))} ضيوف`,
          );
        }}
      >
        <CardHeader>
          <CardTitle as="h3">ابحث عن إقامة</CardTitle>
          <CardDescription>ابحث في الفنادق بالمدينة والتواريخ.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="city">
              <FieldLabel>إلى أين؟</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                combobox
                required
                fullWidth
                items={cities}
                placeholder="ابحث عن مدينة"
              >
                <SelectTrigger />
                <SelectContent />
              </Select>
            </Field>
            <Field>
              <FieldLabel>التواريخ</FieldLabel>
              <DatePicker
                onValueChange={(value) => outcome(value, "الوصول")} // @outcome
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
                aria-label="الوصول"
                endLabel="المغادرة"
              />
              <FieldDescription>الفنادق ممتلئة من 16 إلى 18 نوفمبر.</FieldDescription>
            </Field>
            <Field name="guests">
              <FieldLabel>الضيوف</FieldLabel>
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
          <Button type="submit">ابحث عن إقامة</Button>
          {result ? <p className="text-sm text-muted-foreground">{result}</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
