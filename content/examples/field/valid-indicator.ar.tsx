"use client";

import { Button } from "@/components/okui/button";
import { Field, FieldError, FieldLabel, FieldValidIndicator } from "@/components/okui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The address starts as "a": press Check to see the error, then fix it and the check draws itself.
export default function FieldValidIndicatorExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <Field name="email">
        <FieldLabel>البريد الإلكتروني</FieldLabel>
        <InputGroup fullWidth>
          <InputGroupInput
            onValueChange={outcome} // @outcome
            type="email"
            required
            defaultValue="a"
            autoComplete="email"
          />
          <InputGroupAddon align="inline-end">
            <FieldValidIndicator />
          </InputGroupAddon>
        </InputGroup>
        <FieldError />
      </Field>
      <Button type="submit">تحقق</Button>
    </form>
  );
}
