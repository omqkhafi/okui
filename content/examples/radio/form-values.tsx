"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The chosen item submits its value under the group's name. Nothing chosen, nothing submitted.
export default function RadioFormValuesExample() {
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
        <Radio
          onValueChange={outcome} // @outcome
          name="size"
          className="flex gap-6"
        >
          <Label>
            <RadioItem value="s" />
            Small
          </Label>
          <Label>
            <RadioItem value="m" />
            Medium
          </Label>
          <Label>
            <RadioItem value="l" />
            Large
          </Label>
        </Radio>
      </Field>
      <Button type="submit" className="w-fit">
        Send
      </Button>
      {sent ? <p className="text-sm text-muted-foreground">Sent: size={sent}</p> : null}
    </form>
  );
}
