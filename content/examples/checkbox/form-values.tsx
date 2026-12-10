"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Checkbox, CheckboxGroup } from "@/components/okui/checkbox";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A checked box submits `name=value`, and an unchecked one submits nothing. A group submits one
// pair for each checked box.
export default function CheckboxFormValuesExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState("");

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const pairs = Array.from(data.entries(), ([key, value]) => `${key}=${String(value)}`);
        setSent(pairs.join("&") || "nothing");
      }}
    >
      <Field name="interests">
        <FieldLabel>Interests</FieldLabel>
        <CheckboxGroup
          onValueChange={outcome} // @outcome
          name="interests"
          defaultValue={["design"]}
        >
          <Label>
            <Checkbox value="design" />
            Design
          </Label>
          <Label>
            <Checkbox value="code" />
            Code
          </Label>
          <Label>
            <Checkbox value="writing" />
            Writing
          </Label>
        </CheckboxGroup>
      </Field>
      <Field name="terms" orientation="horizontal">
        <Checkbox value="accepted" />
        <FieldLabel>Accept the terms</FieldLabel>
      </Field>
      <Button type="submit" className="w-fit">
        Send
      </Button>
      {sent ? <p className="text-sm text-muted-foreground">Sent: {sent}</p> : null}
    </form>
  );
}
