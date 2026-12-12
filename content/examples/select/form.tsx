"use client";

import { useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const countries = [
  { value: "sa", label: "Saudi Arabia" },
  { value: "se", label: "Sweden" },
  { value: "jp", label: "Japan" },
  { value: "de", label: "Germany" },
];
const topics = ["Design", "Engineering", "Marketing", "Research"];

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
          <FieldLabel>Country</FieldLabel>
          <Select
            onValueChange={(value) => outcome(value, "country")} // @outcome
            name="country"
            autoComplete="country"
            required
            placeholder="Select a country"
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
          <FieldLabel>Topics</FieldLabel>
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
        <FieldLabel>Frequency</FieldLabel>
        <Select
          onValueChange={(value) => outcome(value, "frequency")} // @outcome
          name="frequency"
          form="select-newsletter"
          defaultValue="weekly"
        >
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <div className="flex gap-2">
        <button
          type="submit"
          form="select-newsletter"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
        >
          Save
        </button>
        <button
          type="reset"
          form="select-newsletter"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
        >
          Reset
        </button>
      </div>
      <output dir="ltr" className="text-sm text-muted-foreground">
        {sent || "…"}
      </output>
    </div>
  );
}
