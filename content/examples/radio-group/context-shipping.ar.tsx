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
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Separator } from "@/components/okui/separator";

const methods = [
  { value: "standard", title: "عادي", text: "يصل خلال 5 إلى 7 أيام.", price: 0 },
  { value: "express", title: "سريع", text: "يصل خلال يومين.", price: 12 },
  { value: "same-day", title: "في اليوم نفسه", text: "اطلب قبل الساعة 2 ظهرًا.", price: 25 },
];

const subtotal = 84;

// The total follows the choice. Each method is a card: the label stretches over it.
export default function RadioGroupContextShippingExample() {
  const [method, setMethod] = useState("standard");
  const shipping = methods.find((item) => item.value === method)?.price ?? 0;

  return (
    <Card className="w-full max-w-md">
      <form onSubmit={(event) => event.preventDefault()}>
        <CardHeader>
          <CardTitle as="h3">طريقة التوصيل</CardTitle>
          <CardDescription>اختر سرعة وصول طلبك.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 py-(--card-spacing)">
          <RadioGroup
            aria-label="طريقة التوصيل"
            name="delivery"
            value={method}
            onValueChange={(next) => setMethod(String(next))}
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
                <span className="text-sm font-medium tabular-nums">
                  {item.price === 0 ? "مجاني" : `${item.price} ر.س`}
                </span>
              </Field>
            ))}
          </RadioGroup>
          <Separator />
          <dl className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">المجموع الفرعي</dt>
              <dd className="tabular-nums">{subtotal} ر.س</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">التوصيل</dt>
              <dd className="tabular-nums">{shipping} ر.س</dd>
            </div>
            <div className="flex justify-between font-medium">
              <dt>الإجمالي</dt>
              <dd className="tabular-nums">{subtotal + shipping} ر.س</dd>
            </div>
          </dl>
        </CardContent>
        <CardFooter>
          <Button type="submit">متابعة</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
