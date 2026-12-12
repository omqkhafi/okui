"use client";

import { useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const countries = [
  { value: "sa", label: "السعودية" },
  { value: "se", label: "السويد" },
  { value: "jp", label: "اليابان" },
  { value: "de", label: "ألمانيا" },
];
const topics = ["التصميم", "الهندسة", "التسويق", "البحث"];

export default function SelectFormExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <form
        id="select-newsletter"
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setSent(
            [...new FormData(event.currentTarget)]
              .map(([name, value]) => `${name}=${value}`)
              .join("&"),
          );
        }}
      >
        <Field>
          <FieldLabel>الدولة</FieldLabel>
          <Select
            onValueChange={(value) => outcome(value, "country")} // @outcome
            name="country"
            autoComplete="country"
            required
            placeholder="اختر دولة"
          >
            <SelectTrigger />
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country.value} value={country.value}>
                  {country.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>المواضيع</FieldLabel>
          <Select
            onValueChange={(value) => outcome(value, "topics")} // @outcome
            name="topics"
            multiple
            defaultValue={[topics[0]!]}
          >
            <SelectTrigger />
            <SelectContent>
              {topics.map((topic) => (
                <SelectItem key={topic} value={topic}>
                  {topic}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </form>
      <Field>
        <FieldLabel>التكرار</FieldLabel>
        <Select
          onValueChange={(value) => outcome(value, "frequency")} // @outcome
          name="frequency"
          form="select-newsletter"
          defaultValue="weekly"
        >
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="daily">يوميًا</SelectItem>
            <SelectItem value="weekly">أسبوعيًا</SelectItem>
            <SelectItem value="monthly">شهريًا</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <div className="flex gap-2">
        <button
          type="submit"
          form="select-newsletter"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
        >
          حفظ
        </button>
        <button
          type="reset"
          form="select-newsletter"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
        >
          إعادة ضبط
        </button>
      </div>
      <output dir="ltr" className="text-sm text-muted-foreground">
        {sent || "…"}
      </output>
    </div>
  );
}
