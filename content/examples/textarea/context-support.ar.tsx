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
import { Checkbox } from "@/components/okui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A support request. The Field names the textarea, links its help and its error, and the native
// `required` and `minLength` decide what is valid.
export default function TextareaContextSupportExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState(false);

  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(true);
        }}
        onChange={() => setSent(false)}
      >
        <CardHeader>
          <CardTitle as="h3">تواصل مع الدعم</CardTitle>
          <CardDescription>نردّ خلال يوم عمل واحد.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="topic">
              <FieldLabel>الموضوع</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                placeholder="اختر موضوعًا"
                defaultValue="billing"
              >
                <SelectTrigger />
                <SelectContent>
                  <SelectItem value="billing">الفوترة</SelectItem>
                  <SelectItem value="account">حسابي</SelectItem>
                  <SelectItem value="bug">هناك عطل</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field name="message">
              <FieldLabel>ماذا حدث؟</FieldLabel>
              <Textarea
                onValueChange={(value) => outcome(value, "textarea")} // @outcome
                fullWidth
                size="lg"
                required
                minLength={20}
                placeholder="صف المشكلة وما كنت تتوقع حدوثه"
              />
              <FieldDescription>أضف الخطوات التي أدّت إليها، إن استطعت.</FieldDescription>
              <FieldError />
            </Field>
            <Label>
              <Checkbox
                onCheckedChange={(value) => outcome(value, "diagnostics")} // @outcome
                name="diagnostics"
                defaultChecked
              />
              أرفق معلومات التشخيص
            </Label>
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">إرسال الطلب</Button>
          {sent ? <p className="text-sm text-muted-foreground">تم إرسال الطلب</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
