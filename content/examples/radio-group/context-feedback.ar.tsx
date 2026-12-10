"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The rating is required: press Send without one and focus moves to the group.
export default function RadioGroupContextFeedbackExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle as="h3">شكرًا لك</CardTitle>
          <CardDescription>تصل ملاحظاتك مباشرة إلى الفريق.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="ghost" onClick={() => setSent(false)}>
            إرسال ملاحظة أخرى
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(true);
        }}
      >
        <CardHeader>
          <CardTitle as="h3">كيف كانت زيارتك؟</CardTitle>
          <CardDescription>يستغرق ذلك أقل من دقيقة.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--card-spacing)">
          <FieldGroup>
            <Field name="rating">
              <FieldLabel>تقييمك</FieldLabel>
              <RadioGroup
                onValueChange={(value) => outcome(value, "radioGroup")} // @outcome
                required
                className="flex flex-wrap gap-x-5 gap-y-2"
              >
                <Label>
                  <RadioGroupItem value="poor" />
                  ضعيف
                </Label>
                <Label>
                  <RadioGroupItem value="fair" />
                  مقبول
                </Label>
                <Label>
                  <RadioGroupItem value="good" />
                  جيد
                </Label>
                <Label>
                  <RadioGroupItem value="great" />
                  ممتاز
                </Label>
              </RadioGroup>
              <FieldError match="valueMissing" />
            </Field>
            <Field name="comment">
              <FieldLabel>هل هناك ما يجب أن نعرفه؟</FieldLabel>
              <Textarea
                onValueChange={(value) => outcome(value, "textarea")} // @outcome
                fullWidth
              />
              <FieldDescription>اختياري.</FieldDescription>
            </Field>
            <Button type="submit" className="w-fit">
              إرسال الملاحظات
            </Button>
          </FieldGroup>
        </CardContent>
      </form>
    </Card>
  );
}
