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
        setSent(pairs.join("&") || "لا شيء");
      }}
    >
      <Field name="interests">
        <FieldLabel>الاهتمامات</FieldLabel>
        <CheckboxGroup
          onValueChange={outcome} // @outcome
          name="interests"
          defaultValue={["design"]}
        >
          <Label>
            <Checkbox value="design" />
            التصميم
          </Label>
          <Label>
            <Checkbox value="code" />
            البرمجة
          </Label>
          <Label>
            <Checkbox value="writing" />
            الكتابة
          </Label>
        </CheckboxGroup>
      </Field>
      <Field name="terms" orientation="horizontal">
        <Checkbox value="accepted" />
        <FieldLabel>أوافق على الشروط</FieldLabel>
      </Field>
      <Button type="submit" className="w-fit">
        إرسال
      </Button>
      {sent ? <p className="text-sm text-muted-foreground">المُرسَل: {sent}</p> : null}
    </form>
  );
}
