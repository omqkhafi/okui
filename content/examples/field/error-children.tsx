"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldErrorChildrenExample() {
  const [message, setMessage] = useState<string>();
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const code = String(new FormData(event.currentTarget).get("coupon"));
        setMessage(code === "WELCOME" ? undefined : "This code has expired");
      }}
    >
      <Field name="coupon" invalid={message ? true : undefined}>
        <FieldLabel>Coupon code</FieldLabel>
        <Input fullWidth autoComplete="off" dir="ltr" onValueChange={() => setMessage(undefined)} />
        <FieldDescription>Any code but WELCOME is turned down.</FieldDescription>
        <FieldError>{message}</FieldError>
      </Field>
      <Button type="submit">Apply</Button>
    </form>
  );
}
