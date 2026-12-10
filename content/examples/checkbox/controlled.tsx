"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldLabel } from "@/components/okui/field";

// You own the state with checked and onCheckedChange. details.source says how a change happened.
export default function CheckboxControlledExample() {
  const [checked, setChecked] = useState<boolean | "indeterminate">(true);
  const [source, setSource] = useState("none yet");

  return (
    <div className="flex flex-col items-start gap-3">
      <Field name="newsletter" orientation="horizontal">
        <Checkbox
          checked={checked}
          onCheckedChange={(next, details) => {
            setChecked(next);
            setSource(details.source);
          }}
        />
        <FieldLabel>Send me the newsletter</FieldLabel>
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" onClick={() => setChecked(false)}>
          Clear
        </Button>
        <p className="text-sm text-muted-foreground">Last change from a person: {source}</p>
      </div>
    </div>
  );
}
