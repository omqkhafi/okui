"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldSignupFormExample() {
  const outcome = useOutcome(); // @outcome
  const [created, setCreated] = useState(false);
  return (
    <form
      className="w-full max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        setCreated(true);
      }}
      onChange={() => setCreated(false)}
    >
      <FieldSet>
        <FieldLegend>إنشاء حساب</FieldLegend>
        <FieldDescription>عرّفنا بنفسك قليلًا. لن يستغرق الأمر أكثر من دقيقة.</FieldDescription>
        <FieldGroup>
          <Field name="name">
            <FieldLabel>الاسم الكامل</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input")} // @outcome
              fullWidth
              required
              autoComplete="name"
            />
            <FieldError />
          </Field>
          <Field name="email">
            <FieldLabel>البريد الإلكتروني</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input 2")} // @outcome
              fullWidth
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
            />
            <FieldDescription>سنرسل رسالة تأكيد إلى هذا العنوان.</FieldDescription>
            <FieldError />
          </Field>
          <Field name="password">
            <FieldLabel>كلمة المرور</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input 3")} // @outcome
              fullWidth
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
            <FieldError />
          </Field>
          <FieldSeparator />
          <Field name="bio">
            <FieldLabel optional>نبذة عنك</FieldLabel>
            <Textarea
              onValueChange={(value) => outcome(value, "textarea")} // @outcome
              fullWidth
              maxLength={200}
            />
            <FieldDescription>حتى 200 حرف.</FieldDescription>
            <FieldError />
          </Field>
          <Button type="submit">إنشاء حساب</Button>
          {created ? <p className="text-sm text-muted-foreground">تم إنشاء الحساب</p> : null}
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
