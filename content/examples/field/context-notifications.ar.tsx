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
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Notification settings. Two sets with a legend each, a disabled field that says why, and a
// responsive field that becomes a row when the form is wide enough.
export default function FieldContextNotificationsExample() {
  const outcome = useOutcome(); // @outcome
  const [saved, setSaved] = useState(false);

  return (
    <Card className="w-full max-w-xl">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(true);
        }}
        onChange={() => setSaved(false)}
      >
        <CardHeader>
          <CardTitle as="h3">الإشعارات</CardTitle>
          <CardDescription>اختر كيف نتواصل معك ومتى.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <FieldSet>
              <FieldLegend>القنوات</FieldLegend>
              <FieldGroup className="gap-5">
                <Field orientation="horizontal">
                  <Switch
                    onCheckedChange={(value) => outcome(value, "push")} // @outcome
                    name="push"
                    defaultChecked
                  />
                  <FieldContent>
                    <FieldLabel>الإشعارات الفورية</FieldLabel>
                    <FieldDescription>على هذا الجهاز، لحظة حدوث الأمر.</FieldDescription>
                  </FieldContent>
                </Field>
                <Field orientation="horizontal">
                  <Switch
                    onCheckedChange={(value) => outcome(value, "email")} // @outcome
                    name="email"
                    defaultChecked
                  />
                  <FieldContent>
                    <FieldLabel>البريد الإلكتروني</FieldLabel>
                    <FieldDescription>رسالة لكل ما يحتاج إلى ردّ.</FieldDescription>
                  </FieldContent>
                </Field>
                <Field orientation="horizontal" disabled>
                  <Switch
                    onCheckedChange={(value) => outcome(value, "sms")} // @outcome
                    name="sms"
                  />
                  <FieldContent>
                    <FieldLabel>الرسائل النصية</FieldLabel>
                    <FieldDescription>أضف رقم هاتف إلى ملفك لتفعيلها.</FieldDescription>
                  </FieldContent>
                </Field>
              </FieldGroup>
            </FieldSet>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend variant="label">أخبرني عن</FieldLegend>
              <FieldGroup className="gap-3">
                <Field orientation="horizontal">
                  <Checkbox
                    onCheckedChange={(value) => outcome(value, "mentions")} // @outcome
                    name="mentions"
                    defaultChecked
                  />
                  <FieldLabel>الإشارات والردود</FieldLabel>
                </Field>
                <Field orientation="horizontal">
                  <Checkbox
                    onCheckedChange={(value) => outcome(value, "assigned")} // @outcome
                    name="assigned"
                    defaultChecked
                  />
                  <FieldLabel>المهام المسندة إليّ</FieldLabel>
                </Field>
                <Field orientation="horizontal">
                  <Checkbox
                    onCheckedChange={(value) => outcome(value, "news")} // @outcome
                    name="news"
                  />
                  <FieldLabel>أخبار المنتج</FieldLabel>
                </Field>
              </FieldGroup>
            </FieldSet>
            <FieldSeparator />
            <Field orientation="responsive" name="digest">
              <FieldContent>
                <FieldLabel>الملخص</FieldLabel>
                <FieldDescription>اجمع ما ليس عاجلًا في رسالة واحدة.</FieldDescription>
              </FieldContent>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                defaultValue="daily"
              >
                <SelectTrigger />
                <SelectContent>
                  <SelectItem value="never">أبدًا</SelectItem>
                  <SelectItem value="daily">كل يوم</SelectItem>
                  <SelectItem value="weekly">كل أسبوع</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">حفظ الإعدادات</Button>
          {saved ? <p className="text-sm text-muted-foreground">تم حفظ الإعدادات</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
