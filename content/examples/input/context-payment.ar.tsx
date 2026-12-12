"use client";

import { LockPasswordIcon } from "@hugeicons/core-free-icons";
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
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A card form. Digits-only fields keep the number pad on a phone, and the three small fields share
// one row. The card number and the code are identity values, so they read in one direction.
export default function InputContextPaymentExample() {
  const outcome = useOutcome(); // @outcome
  const [paid, setPaid] = useState(false);
  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPaid(true);
        }}
        onChange={() => setPaid(false)}
      >
        <CardHeader>
          <CardTitle as="h3">الدفع</CardTitle>
          <CardDescription>تُخصم قيمة الطلب من بطاقتك عند تأكيده.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--card-spacing)">
          <FieldGroup>
            <Field name="holder">
              <FieldLabel>الاسم على البطاقة</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                required
                autoComplete="cc-name"
              />
              <FieldError />
            </Field>
            <Field name="number">
              <FieldLabel>رقم البطاقة</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input 2")} // @outcome
                fullWidth
                required
                characters="digits"
                inputMode="numeric"
                autoComplete="cc-number"
                minLength={15}
                maxLength={16}
                placeholder="1234123412341234"
              />
              <FieldError />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field name="expiry">
                <FieldLabel>تاريخ الانتهاء</FieldLabel>
                <Input
                  onValueChange={(value) => outcome(value, "input 3")} // @outcome
                  fullWidth
                  required
                  autoComplete="cc-exp"
                  pattern="(0[1-9]|1[0-2])/[0-9]{2}"
                  placeholder="MM/YY"
                />
                <FieldError />
              </Field>
              <Field name="cvc">
                <FieldLabel>رمز الأمان</FieldLabel>
                <Input
                  onValueChange={(value) => outcome(value, "input 4")} // @outcome
                  fullWidth
                  required
                  characters="digits"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  minLength={3}
                  maxLength={4}
                  placeholder="123"
                />
                <FieldError />
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-3">
          <Button type="submit" fullWidth>
            <Icon icon={LockPasswordIcon} />
            ادفع 240.00
          </Button>
          {paid ? (
            <p className="text-center text-sm text-muted-foreground">تم استلام الدفعة</p>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}
