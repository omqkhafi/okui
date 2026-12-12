"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldLoginFormExample() {
  const outcome = useOutcome(); // @outcome
  const [signedIn, setSignedIn] = useState<string>();
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        setSignedIn(String(new FormData(event.currentTarget).get("email")));
      }}
    >
      <FieldGroup>
        <Field name="email">
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input
            onValueChange={(value) => outcome(value, "input")} // @outcome
            fullWidth
            type="email"
            required
            autoComplete="email"
            placeholder="name@example.com"
          />
          <FieldError />
        </Field>
        <Field name="password">
          <FieldLabel>كلمة المرور</FieldLabel>
          <Input
            onValueChange={(value) => outcome(value, "input 2")} // @outcome
            fullWidth
            type="password"
            required
            minLength={8}
            autoComplete="current-password"
          />
          <FieldDescription>8 أحرف على الأقل.</FieldDescription>
          <FieldError />
        </Field>
      </FieldGroup>
      <Button type="submit">تسجيل الدخول</Button>
      {signedIn ? (
        <p className="text-sm text-muted-foreground">
          تم تسجيل الدخول باسم <bdi>{signedIn}</bdi>
        </p>
      ) : null}
    </form>
  );
}
