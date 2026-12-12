"use client";

import { useState } from "react";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectInvalidExample() {
  const outcome = useOutcome(); // @outcome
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
        <FieldLabel>طريقة الشحن</FieldLabel>
        <Select
          onValueChange={outcome} // @outcome
          required
          placeholder="اختر طريقة الشحن"
        >
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="standard">عادي</SelectItem>
            <SelectItem value="express">سريع</SelectItem>
            <SelectItem value="overnight">في اليوم التالي</SelectItem>
          </SelectContent>
        </Select>
        <FieldDescription>يصل الشحن السريع خلال يومي عمل.</FieldDescription>
        <FieldError match="valueMissing">اختر طريقة الشحن.</FieldError>
      </Field>
      <button type="submit" className="rounded-md border border-border px-3 py-1.5 text-sm">
        متابعة
      </button>
      <output dir="ltr" className="text-sm text-muted-foreground">
        {sent || "…"}
      </output>
    </form>
  );
}
