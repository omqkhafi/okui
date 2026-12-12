"use client";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { SignaturePad } from "@/components/okui/signature-pad";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `name` submits the signature as a PNG data URL (`valueFormat` also takes `svg` and `json`).
// `required` blocks the form until there is a signature, with the browser's own message, and a
// reset returns the pad to where it began.
export default function SignaturePadFormExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form
      className="flex w-full max-w-lg flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        outcome({ ...data, signature: String(data.signature).slice(0, 40) + "..." }); // @outcome
      }}
    >
      <Field>
        <FieldLabel>الاسم الكامل</FieldLabel>
        <Input name="fullName" required autoComplete="name" />
      </Field>
      <SignaturePad name="signature" required />
      <div className="flex gap-2">
        <Button type="submit">أوافق وأوقّع</Button>
        <Button type="reset" variant="ghost">
          إعادة ضبط
        </Button>
      </div>
    </form>
  );
}
