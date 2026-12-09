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
        setMessage(code === "WELCOME" ? undefined : "انتهت صلاحية هذا الرمز");
      }}
    >
      <Field name="coupon" invalid={message ? true : undefined}>
        <FieldLabel>رمز القسيمة</FieldLabel>
        <Input fullWidth autoComplete="off" dir="ltr" onValueChange={() => setMessage(undefined)} />
        <FieldDescription>يُرفض أي رمز غير WELCOME.</FieldDescription>
        <FieldError>{message}</FieldError>
      </Field>
      <Button type="submit">تطبيق</Button>
    </form>
  );
}
