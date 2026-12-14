"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldFieldsetDisabledExample() {
  const outcome = useOutcome(); // @outcome
  const [locked, setLocked] = useState(false);
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-6"
      onSubmit={(event) => event.preventDefault()}
    >
      <FieldSet disabled={locked}>
        <FieldLegend>التوصيل</FieldLegend>
        <FieldDescription>تعطّل المجموعة المعطّلة كل حقل بداخلها.</FieldDescription>
        <FieldGroup>
          <Field name="street">
            <FieldLabel>الشارع</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input")} // @outcome
              fullWidth
              defaultValue="طريق الملك فهد"
            />
          </Field>
          <Field name="city">
            <FieldLabel>المدينة</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input 2")} // @outcome
              fullWidth
              defaultValue="الرياض"
            />
          </Field>
        </FieldGroup>
      </FieldSet>
      <Button type="button" variant="secondary" onClick={() => setLocked((value) => !value)}>
        {locked ? "فتح المجموعة" : "قفل المجموعة"}
      </Button>
    </form>
  );
}
