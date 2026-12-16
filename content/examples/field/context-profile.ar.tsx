"use client";

import { useState } from "react";

import { Avatar } from "@/components/okui/avatar";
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
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/okui/field";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Switch } from "@/components/okui/switch";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A profile page. The username is an Input Group with a fixed prefix, the bio is optional, and
// the switch is a horizontal Field: its control comes first, so it sits at the start.
export default function FieldContextProfileExample() {
  const outcome = useOutcome(); // @outcome
  const [saved, setSaved] = useState(false);

  return (
    <Card className="w-full max-w-lg">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(true);
        }}
        onChange={() => setSaved(false)}
      >
        <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-3">
          <Avatar size="lg" name="سارة العلي" className="row-span-2" />
          <CardTitle as="h3">ملفك الشخصي</CardTitle>
          <CardDescription>هكذا يراك الآخرون.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="name">
              <FieldLabel>الاسم المعروض</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                required
                autoComplete="name"
                defaultValue="سارة العلي"
              />
              <FieldError />
            </Field>
            <Field name="username">
              <FieldLabel>اسم المستخدم</FieldLabel>
              <InputGroup fullWidth>
                <InputGroupAddon align="inline-start">
                  <InputGroupText>okui.dev/</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  onValueChange={(value) => outcome(value, "inputGroupInput")} // @outcome
                  required
                  minLength={3}
                  pattern="[a-z0-9_]+"
                  title="أحرف لاتينية صغيرة وأرقام وشرطة سفلية"
                  autoComplete="username"
                  defaultValue="sara"
                />
              </InputGroup>
              <FieldDescription>عنوانك العام. يمكنك تغييره مرة في الشهر.</FieldDescription>
              <FieldError />
            </Field>
            <Field name="bio">
              <FieldLabel optional>النبذة</FieldLabel>
              <Textarea
                onValueChange={(value) => outcome(value, "textarea")} // @outcome
                fullWidth
                maxLength={160}
                defaultValue="مصممة واجهات، أحب الخطوط وقراءة كل ما يتعلق بها."
              />
              <FieldDescription>160 حرفًا على الأكثر.</FieldDescription>
              <FieldError />
            </Field>
            <Field name="language">
              <FieldLabel>اللغة</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                defaultValue="en"
              >
                <SelectTrigger />
                <SelectContent>
                  <SelectItem value="en">الإنجليزية</SelectItem>
                  <SelectItem value="ar">العربية</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <FieldSeparator />
            <Field orientation="horizontal">
              <Switch
                onCheckedChange={(value) => outcome(value, "public")} // @outcome
                name="public"
                defaultChecked
              />
              <FieldContent>
                <FieldLabel>ملف عام</FieldLabel>
                <FieldDescription>يستطيع كل من لديه الرابط رؤية مشاريعك.</FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">حفظ التغييرات</Button>
          {saved ? <p className="text-sm text-muted-foreground">تم حفظ الملف</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
