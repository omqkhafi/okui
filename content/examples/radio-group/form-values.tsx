"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The chosen item submits its value under the group's name. Nothing chosen, nothing submitted.
export default function RadioGroupFormValuesExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState("");

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSent(String(data.get("size") ?? "nothing"));
      }}
    >
      <Field name="size">
        <FieldLabel>T-shirt size</FieldLabel>
        <RadioGroup
          onValueChange={outcome} // @outcome
          name="size"
          className="flex gap-6"
        >
          <Label>
            <RadioGroupItem value="s" />
            Small
          </Label>
          <Label>
            <RadioGroupItem value="m" />
            Medium
          </Label>
          <Label>
            <RadioGroupItem value="l" />
            Large
          </Label>
        </RadioGroup>
      </Field>
      <Button type="submit" className="w-fit">
        Send
      </Button>
      {sent ? <p className="text-sm text-muted-foreground">Sent: size={sent}</p> : null}
    </form>
  );
}
