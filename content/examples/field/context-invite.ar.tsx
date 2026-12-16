"use client";

import { useState } from "react";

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
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Inviting a teammate. The browser checks that the address is an email. Whether the person is
// already on the team is the server's to say, so it comes back through `invalid` and a message,
// and it is cleared as soon as the address changes.
export default function FieldContextInviteExample() {
  const outcome = useOutcome(); // @outcome
  const [taken, setTaken] = useState<string>();
  const [sent, setSent] = useState<string>();

  return (
    <Card className="w-full max-w-lg">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const email = String(new FormData(event.currentTarget).get("email"));
          if (email === "ada@example.com") {
            setTaken(email);
            setSent(undefined);
          } else {
            setTaken(undefined);
            setSent(email);
          }
        }}
      >
        <CardHeader>
          <CardTitle as="h3">دعوة زميل</CardTitle>
          <CardDescription>تصله رسالة فيها رابط يعمل لمدة 7 أيام.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="email" invalid={taken ? true : undefined}>
              <FieldLabel>البريد الإلكتروني</FieldLabel>
              <Input
                fullWidth
                type="email"
                required
                autoComplete="off"
                placeholder="name@company.com"
                onValueChange={() => {
                  setTaken(undefined);
                  setSent(undefined);
                }}
              />
              <FieldDescription>جرّب ada@example.com لترى الخادم يرفض.</FieldDescription>
              <FieldError match="valueMissing" />
              <FieldError match="typeMismatch" />
              {taken ? (
                <FieldError match>
                  <bdi>{taken}</bdi> عضو في هذا الفريق بالفعل
                </FieldError>
              ) : null}
            </Field>
            <Field name="role">
              <FieldLabel>الدور</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                defaultValue="editor"
              >
                <SelectTrigger />
                <SelectContent>
                  <SelectItem value="viewer">مشاهد</SelectItem>
                  <SelectItem value="editor">محرر</SelectItem>
                  <SelectItem value="admin">مسؤول</SelectItem>
                </SelectContent>
              </Select>
              <FieldDescription>
                يعدّل المحررون المحتوى، ويستطيع المسؤولون الدعوة أيضًا.
              </FieldDescription>
            </Field>
            <Field name="note">
              <FieldLabel optional>ملاحظة شخصية</FieldLabel>
              <Textarea
                onValueChange={(value) => outcome(value, "textarea")} // @outcome
                fullWidth
                maxLength={240}
                placeholder="اذكر سبب دعوته"
              />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">إرسال الدعوة</Button>
          {sent ? (
            <p className="text-sm text-muted-foreground">
              أُرسلت الدعوة إلى <bdi>{sent}</bdi>
            </p>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}
