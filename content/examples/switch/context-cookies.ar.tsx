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
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The necessary cookies are on and cannot change: the reason is in the description. The two
// buttons write the same state the switches show.
export default function SwitchContextCookiesExample() {
  const outcome = useOutcome(); // @outcome
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(true);
        }}
      >
        <CardHeader>
          <CardTitle as="h3">تفضيلات ملفات تعريف الارتباط</CardTitle>
          <CardDescription>اختر ما يجوز لهذا الموقع استخدامه منها.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field orientation="horizontal" disabled>
              <Switch
                onCheckedChange={outcome} // @outcome
                defaultChecked
              />
              <FieldContent>
                <FieldLabel>الضرورية</FieldLabel>
                <FieldDescription>مفعّلة دائمًا: يحتاج الموقع إليها ليعمل.</FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <Switch name="analytics" checked={analytics} onCheckedChange={setAnalytics} />
              <FieldContent>
                <FieldLabel>التحليلات</FieldLabel>
                <FieldDescription>تساعدنا على معرفة الصفحات التي يستخدمها الناس.</FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <Switch name="marketing" checked={marketing} onCheckedChange={setMarketing} />
              <FieldContent>
                <FieldLabel>التسويق</FieldLabel>
                <FieldDescription>تعرض عليك عروضًا تناسب اهتماماتك.</FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-wrap gap-2">
          <Button type="submit">حفظ الاختيارات</Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setAnalytics(true);
              setMarketing(true);
            }}
          >
            قبول الكل
          </Button>
          {saved ? <p className="text-sm text-muted-foreground">تم حفظ اختياراتك.</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
