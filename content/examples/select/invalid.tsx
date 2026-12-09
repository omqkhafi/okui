"use client";

import { useState } from "react";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectInvalidExample() {
  const [sent, setSent] = useState("");
  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("shipping")));
      }}
    >
      <Field name="shipping">
        <FieldLabel>Shipping method</FieldLabel>
        <Select required placeholder="Select a shipping method">
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="standard">Standard</SelectItem>
            <SelectItem value="express">Express</SelectItem>
            <SelectItem value="overnight">Overnight</SelectItem>
          </SelectContent>
        </Select>
        <FieldDescription>Express arrives in two business days.</FieldDescription>
        <FieldError match="valueMissing">Choose a shipping method.</FieldError>
      </Field>
      <button type="submit" className="rounded-md border border-border px-3 py-1.5 text-sm">
        Continue
      </button>
      <output dir="ltr" className="text-sm text-muted-foreground">
        {sent || "…"}
      </output>
    </form>
  );
}
