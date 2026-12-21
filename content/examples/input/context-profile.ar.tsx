"use client";

import { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { EmailInput } from "@/components/okui/email-input";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A profile form: a plain field, a handle with a fixed prefix, an email and a short bio.
export default function InputContextProfileExample() {
  const outcome = useOutcome(); // @outcome
  const [saved, setSaved] = useState(false);
  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(true);
        }}
        onChange={() => setSaved(false)}
      >
        <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-3">
          <Avatar size="lg" name="نورة الحداد" className="row-span-2">
            <AvatarFallback />
          </Avatar>
          <CardTitle as="h3">الملف العام</CardTitle>
          <CardDescription>هكذا يراك زملاؤك.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="name">
              <FieldLabel>الاسم المعروض</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                clearable
                required
                defaultValue="نورة الحداد"
                autoComplete="name"
              />
              <FieldError />
            </Field>
            <Field name="handle">
              <FieldLabel>المعرّف</FieldLabel>
              <InputGroup fullWidth>
                <InputGroupInput
                  onValueChange={(value) => outcome(value, "inputGroupInput")} // @outcome
                  required
                  pattern="[a-z0-9\-]+"
                  defaultValue="nora"
                />
                <InputGroupAddon>
                  <InputGroupText>okui.dev/</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>أحرف لاتينية صغيرة وأرقام وشرطات.</FieldDescription>
              <FieldError />
            </Field>
            <Field name="email">
              <FieldLabel>البريد الإلكتروني</FieldLabel>
              <EmailInput
                onValueChange={(value) => outcome(value, "input 2")} // @outcome
                fullWidth
                required
                autoComplete="email"
                defaultValue="nora@example.com"
              />
              <FieldError />
            </Field>
            <Field name="bio">
              <FieldLabel optional>نبذة</FieldLabel>
              <Textarea
                onValueChange={(value) => outcome(value, "textarea")} // @outcome
                fullWidth
                maxLength={160}
                placeholder="سطر عن عملك"
              />
              <FieldDescription>حتى 160 حرفًا.</FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">حفظ الملف</Button>
          {saved ? <p className="text-sm text-muted-foreground">تم حفظ الملف</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
