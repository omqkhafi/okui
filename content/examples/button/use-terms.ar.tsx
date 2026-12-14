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
        <FieldLabel>أوافق على الشروط</FieldLabel>
      </Field>
      <Button disabled={!accepted}>إنشاء حساب</Button>
    </div>
  );
}
