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
        <FieldLegend>Delivery</FieldLegend>
        <FieldDescription>A disabled set disables every field in it.</FieldDescription>
        <FieldGroup>
          <Field name="street">
            <FieldLabel>Street</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input")} // @outcome
              fullWidth
              defaultValue="King Fahd Road"
            />
          </Field>
          <Field name="city">
            <FieldLabel>City</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input 2")} // @outcome
              fullWidth
              defaultValue="Riyadh"
            />
          </Field>
        </FieldGroup>
      </FieldSet>
      <Button type="button" variant="secondary" onClick={() => setLocked((value) => !value)}>
        {locked ? "Unlock the set" : "Lock the set"}
      </Button>
    </form>
  );
}
