"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldLabel } from "@/components/okui/field";

export default function ButtonUseTermsExample() {
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="flex flex-col items-center gap-3">
      <Field name="terms" orientation="horizontal">
        <Checkbox checked={accepted} onCheckedChange={(value) => setAccepted(value === true)} />
        <FieldLabel>I accept the terms</FieldLabel>
      </Field>
      <Button disabled={!accepted}>Create account</Button>
    </div>
  );
}
