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
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Separator } from "@/components/okui/separator";
import { useOutcome } from "@/docs/outcome"; // @outcome

const countries = [
  { value: "sa", label: "السعودية" },
  { value: "ae", label: "الإمارات" },
  { value: "kw", label: "الكويت" },
  { value: "qa", label: "قطر" },
  { value: "bh", label: "البحرين" },
  { value: "om", label: "عُمان" },
  { value: "eg", label: "مصر" },
  { value: "jo", label: "الأردن" },
];

const methods = [
  { value: "standard", label: "عادي", note: "من 5 إلى 7 أيام", price: 0 },
  { value: "express", label: "سريع", note: "يومان", price: 12 },
  { value: "same-day", label: "في اليوم نفسه", note: "عند الطلب قبل الظهر", price: 25 },
];

const SUBTOTAL = 180;

// A shipping step: a type-ahead country, a delivery method that changes the total, and the order
// summary beside the button that places it.
export default function SelectContextCheckoutExample() {
  const outcome = useOutcome(); // @outcome
  const [method, setMethod] = useState<string | null>("standard");
  const [placed, setPlaced] = useState(false);
  const shipping = methods.find((item) => item.value === method)?.price ?? 0;
  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPlaced(true);
        }}
        onChange={() => setPlaced(false)}
      >
        <CardHeader>
          <CardTitle as="h3">الشحن</CardTitle>
          <CardDescription>إلى أين نرسل طلبك؟</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="name">
              <FieldLabel>الاسم الكامل</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                required
                autoComplete="name"
              />
              <FieldError />
            </Field>
            <Field name="country">
              <FieldLabel>الدولة</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                combobox
                required
                fullWidth
                items={countries}
                autoComplete="country-name"
                placeholder="ابحث عن دولة"
              >
                <SelectTrigger />
                <SelectContent />
              </Select>
              <FieldError />
            </Field>
            <Field name="method">
              <FieldLabel>التوصيل</FieldLabel>
              <Select fullWidth required value={method} onValueChange={setMethod}>
                <SelectTrigger />
                <SelectContent>
                  {methods.map((item) => (
                    <SelectItem key={item.value} value={item.value} label={item.label}>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span>{item.label}</span>
                        <span className="text-xs text-muted-foreground">{item.note}</span>
                      </span>
                      <span className="tabular-nums">
                        {item.price === 0 ? "مجاني" : item.price.toFixed(2)}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError />
            </Field>
          </FieldGroup>
        </CardContent>
        <Separator />
        <CardFooter className="flex-col items-stretch gap-4 pt-(--ok-card-spacing)">
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">المجموع الفرعي</dt>
            <dd className="tabular-nums">{SUBTOTAL.toFixed(2)}</dd>
            <dt className="text-muted-foreground">الشحن</dt>
            <dd className="tabular-nums">{shipping === 0 ? "مجاني" : shipping.toFixed(2)}</dd>
            <dt className="font-medium">الإجمالي</dt>
            <dd className="font-medium tabular-nums">{(SUBTOTAL + shipping).toFixed(2)}</dd>
          </dl>
          <Button type="submit" fullWidth>
            إتمام الطلب
          </Button>
          {placed ? (
            <p className="text-center text-sm text-muted-foreground">تم إتمام الطلب</p>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}
