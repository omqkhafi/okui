"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldError, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// What a form library or a schema reports: some of it repeats.
const ONE = [{ message: "قصيرة جدًا" }, { message: "قصيرة جدًا" }];
const SEVERAL = [
  { message: "قصيرة جدًا" },
  { message: "يلزم رقم" },
  { message: "قصيرة جدًا" },
  { message: "يلزم حرف كبير" },
];

export default function FieldErrorErrorsExample() {
  const outcome = useOutcome(); // @outcome
  const [issues, setIssues] = useState<{ message: string }[]>(ONE);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field name="password" invalid={issues.length > 0 ? true : undefined}>
        <FieldLabel>كلمة المرور</FieldLabel>
        <Input
          onValueChange={outcome} // @outcome
          fullWidth
          type="password"
          autoComplete="new-password"
        />
        <FieldError errors={issues} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setIssues(ONE)}>
          مشكلة واحدة
        </Button>
        <Button variant="secondary" onClick={() => setIssues(SEVERAL)}>
          عدة مشكلات
        </Button>
        <Button variant="secondary" onClick={() => setIssues([])}>
          بلا مشكلات
        </Button>
      </div>
    </div>
  );
}
