"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { PasswordInput } from "@/components/okui/password-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A sign-in form that answers like a server: any password but "okui-2026" is refused, and the
// field shakes and says so. Editing the field takes the error away.
export default function InputContextSignInExample() {
  const outcome = useOutcome(); // @outcome
  const [refused, setRefused] = useState(false);
  const [email, setEmail] = useState<string>();
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-5"
      onSubmit={async (event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        await wait(700);
        const ok = data.get("password") === "okui-2026";
        setRefused(!ok);
        setEmail(ok ? String(data.get("email")) : undefined);
      }}
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold">أهلًا بعودتك</h3>
        <p className="text-sm text-muted-foreground">سجّل الدخول لترى مشاريعك.</p>
      </div>
      <FieldGroup>
        <Field name="email">
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input
            onValueChange={(value) => outcome(value, "input")} // @outcome
            fullWidth
            type="email"
            required
            autoComplete="username"
            placeholder="name@example.com"
          />
          <FieldError />
        </Field>
        <Field name="password" invalid={refused ? true : undefined}>
          <FieldLabel>كلمة المرور</FieldLabel>
          <PasswordInput
            fullWidth
            required
            autoComplete="current-password"
            onValueChange={() => setRefused(false)}
          />
          <FieldDescription>جرّب okui-2026 للدخول.</FieldDescription>
          <FieldError match="valueMissing" />
          {refused ? <FieldError match>كلمة المرور غير صحيحة.</FieldError> : null}
        </Field>
        <Field name="remember" orientation="horizontal">
          <Checkbox
            onCheckedChange={(value) => outcome(value, "checkbox")} // @outcome
          />
          <FieldContent>
            <FieldLabel>أبقني مسجّلًا</FieldLabel>
          </FieldContent>
        </Field>
      </FieldGroup>
      <Button type="submit" fullWidth>
        تسجيل الدخول
      </Button>
      {email ? (
        <p className="text-sm text-muted-foreground">
          سجّلتَ الدخول بحساب <bdi>{email}</bdi>
        </p>
      ) : null}
    </form>
  );
}
