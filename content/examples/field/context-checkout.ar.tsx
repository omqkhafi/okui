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
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { useOutcome } from "@/docs/outcome"; // @outcome

const methods = [
  { value: "card", title: "بطاقة", text: "يُخصم اليوم." },
  { value: "transfer", title: "تحويل مصرفي", text: "يستغرق يومًا أو يومين." },
];

// Payment at checkout. The method is a group of horizontal Fields, each one a card. The card
// fields are on the page only for a card, and each answers to the native rules of its control.
export default function FieldContextCheckoutExample() {
  const outcome = useOutcome(); // @outcome
  const [method, setMethod] = useState("card");
  const [paid, setPaid] = useState(false);

  return (
    <Card className="w-full max-w-lg">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPaid(true);
        }}
        onChange={() => setPaid(false)}
      >
        <CardHeader>
          <CardTitle as="h3">الدفع</CardTitle>
          <CardDescription>طلبك 3 منتجات، بمبلغ 48.00 دولارًا مع التوصيل.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--card-spacing)">
          <FieldSet>
            <FieldLegend variant="label">طريقة الدفع</FieldLegend>
            <RadioGroup
              aria-label="طريقة الدفع"
              value={method}
              onValueChange={(value) => setMethod(String(value))}
              className="sm:grid-cols-2"
            >
              {methods.map((item) => (
                <Field
                  key={item.value}
                  orientation="horizontal"
                  className="relative rounded-xl border border-border p-4 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:ring-1 has-data-checked:ring-primary"
                >
                  <RadioGroupItem value={item.value} />
                  <FieldContent>
                    <FieldLabel className="after:absolute after:inset-0">{item.title}</FieldLabel>
                    <FieldDescription>{item.text}</FieldDescription>
                  </FieldContent>
                </Field>
              ))}
            </RadioGroup>
            {method === "card" ? (
              <FieldGroup>
                <Field name="holder">
                  <FieldLabel>الاسم على البطاقة</FieldLabel>
                  <Input
                    onValueChange={(value) => outcome(value, "input")} // @outcome
                    fullWidth
                    required
                    autoComplete="cc-name"
                    defaultValue="سارة العلي"
                  />
                  <FieldError />
                </Field>
                <Field name="number">
                  <FieldLabel>رقم البطاقة</FieldLabel>
                  <Input
                    onValueChange={(value) => outcome(value, "input 2")} // @outcome
                    fullWidth
                    required
                    inputMode="numeric"
                    autoComplete="cc-number"
                    minLength={15}
                    maxLength={19}
                    placeholder="1234 5678 9012 3456"
                  />
                  <FieldError />
                </Field>
                <FieldGroup className="grid grid-cols-2 gap-4">
                  <Field name="expiry">
                    <FieldLabel>تاريخ الانتهاء</FieldLabel>
                    <Input
                      onValueChange={(value) => outcome(value, "input 3")} // @outcome
                      fullWidth
                      required
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM / YY"
                    />
                    <FieldError />
                  </Field>
                  <Field name="cvc">
                    <FieldLabel>رمز الأمان</FieldLabel>
                    <Input
                      onValueChange={(value) => outcome(value, "input 4")} // @outcome
                      fullWidth
                      required
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      minLength={3}
                      maxLength={4}
                    />
                    <FieldError />
                  </Field>
                </FieldGroup>
              </FieldGroup>
            ) : (
              <FieldDescription>
                سنرسل بيانات الحساب المصرفي بالبريد. ويُشحن الطلب عند وصول الدفعة.
              </FieldDescription>
            )}
            <FieldSeparator />
            <Field orientation="horizontal">
              <Checkbox
                onCheckedChange={(value) => outcome(value, "billing")} // @outcome
                name="billing"
                defaultChecked
              />
              <FieldContent>
                <FieldLabel>عنوان الفاتورة هو عنوان التوصيل نفسه</FieldLabel>
              </FieldContent>
            </Field>
          </FieldSet>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">ادفع 48.00 دولارًا</Button>
          {paid ? <p className="text-sm text-muted-foreground">تم قبول الدفعة</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
