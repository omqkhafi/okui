"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

type Invalid = boolean | undefined;

// `invalid` is what your code knows. `true` shows the error now, `false` hides it, and
// `undefined` gives the field back to the browser's own validation.
export default function FieldInvalidExample() {
  const outcome = useOutcome(); // @outcome
  const [invalid, setInvalid] = useState<Invalid>(undefined);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field name="username" invalid={invalid}>
        <FieldLabel>Username</FieldLabel>
        <Input
          onValueChange={outcome} // @outcome
          fullWidth
          defaultValue="ada"
          autoComplete="username"
        />
        <FieldDescription>Use the buttons to set invalid from code.</FieldDescription>
        <FieldError>That username is already taken</FieldError>
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => setInvalid(true)}>
          Show error
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setInvalid(false)}>
          Hide error
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setInvalid(undefined)}>
          Native validation
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        invalid is <bdi>{String(invalid)}</bdi>
      </p>
    </div>
  );
}
