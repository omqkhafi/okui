"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/okui/field";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Turning the public profile off turns the two settings that depend on it off and disables them.
// The reason is in their descriptions, so it is read with them.
export default function SwitchContextPrivacyExample() {
  const outcome = useOutcome(); // @outcome
  const [visible, setVisible] = useState(true);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle as="h3">خصوصية الملف الشخصي</CardTitle>
        <CardDescription>تحكّم فيما يراه الآخرون عنك.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field orientation="horizontal">
            <Switch name="public" checked={visible} onCheckedChange={setVisible} />
            <FieldContent>
              <FieldLabel>ملف شخصي عام</FieldLabel>
              <FieldDescription>يستطيع كل من لديه الرابط عرض ملفك الشخصي.</FieldDescription>
            </FieldContent>
          </Field>
          <FieldSeparator />
          <Field orientation="horizontal" disabled={!visible}>
            <Switch
              onCheckedChange={(value) => outcome(value, "email")} // @outcome
              name="email"
              defaultChecked
            />
            <FieldContent>
              <FieldLabel>إظهار بريدي الإلكتروني</FieldLabel>
              <FieldDescription>
                {visible ? "يظهر تحت اسمك." : "فعّل الملف الشخصي العام أولًا."}
              </FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal" disabled={!visible}>
            <Switch
              onCheckedChange={(value) => outcome(value, "activity")} // @outcome
              name="activity"
            />
            <FieldContent>
              <FieldLabel>إظهار نشاطي الأخير</FieldLabel>
              <FieldDescription>
                {visible ? "آخر خمس مساهمات لك." : "فعّل الملف الشخصي العام أولًا."}
              </FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
