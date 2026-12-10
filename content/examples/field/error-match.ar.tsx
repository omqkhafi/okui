"use client";

import { Button } from "@/components/okui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Each error names the problem it is for, and shows OKUI's own text for it.
export default function FieldErrorMatchExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-6"
      onSubmit={(event) => event.preventDefault()}
    >
      <FieldGroup>
        <Field name="email">
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input
            onValueChange={outcome} // @outcome
            fullWidth
            type="email"
            required
            autoComplete="email"
          />
          <FieldError match="valueMissing" />
          <FieldError match="typeMismatch" />
        </Field>
      </FieldGroup>
      <Button type="submit">إرسال</Button>
    </form>
  );
}
