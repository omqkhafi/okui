"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldError, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// What a form library or a schema reports: some of it repeats.
const ONE = [{ message: "Too short" }, { message: "Too short" }];
const SEVERAL = [
  { message: "Too short" },
  { message: "Needs a digit" },
  { message: "Too short" },
  { message: "Needs a capital letter" },
];

export default function FieldErrorErrorsExample() {
  const outcome = useOutcome(); // @outcome
  const [issues, setIssues] = useState<{ message: string }[]>(ONE);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field name="password" invalid={issues.length > 0 ? true : undefined}>
        <FieldLabel>Password</FieldLabel>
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
          One issue
        </Button>
        <Button variant="secondary" onClick={() => setIssues(SEVERAL)}>
          Several issues
        </Button>
        <Button variant="secondary" onClick={() => setIssues([])}>
          No issues
        </Button>
      </div>
    </div>
  );
}
