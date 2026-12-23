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
import { Radio, RadioItem } from "@/components/okui/radio";
import { Separator } from "@/components/okui/separator";

const methods = [
  { value: "standard", title: "Standard", text: "Arrives in 5 to 7 days.", price: 0 },
  { value: "express", title: "Express", text: "Arrives in 2 days.", price: 12 },
  { value: "same-day", title: "Same day", text: "Order before 2 pm.", price: 25 },
];

const subtotal = 84;

// The total follows the choice. Each method is a card: the label stretches over it.
export default function RadioContextShippingExample() {
  const [method, setMethod] = useState("standard");
  const shipping = methods.find((item) => item.value === method)?.price ?? 0;

  return (
    <Card className="w-full max-w-md">
      <form onSubmit={(event) => event.preventDefault()}>
        <CardHeader>
          <CardTitle as="h3">Delivery method</CardTitle>
          <CardDescription>Choose how fast your order should arrive.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 py-(--ok-card-spacing)">
          <Radio
            aria-label="Delivery method"
            name="delivery"
            value={method}
            onValueChange={(next) => setMethod(String(next))}
          >
            {methods.map((item) => (
              <Field
                key={item.value}
                orientation="horizontal"
                className="relative rounded-(--ok-radius-surface) bg-(--ok-fill-1) p-4 ok-edge-contrast ok-hover [--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)] has-data-checked:bg-(--ok-fill-2)"
              >
                <RadioItem value={item.value} />
                <FieldContent>
                  <FieldLabel className="after:absolute after:inset-0">{item.title}</FieldLabel>
                  <FieldDescription>{item.text}</FieldDescription>
                </FieldContent>
                <span className="text-sm font-medium tabular-nums">
                  {item.price === 0 ? "Free" : `$${item.price}`}
                </span>
              </Field>
            ))}
          </Radio>
          <Separator />
          <dl className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">${subtotal}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="tabular-nums">${shipping}</dd>
            </div>
            <div className="flex justify-between font-medium">
              <dt>Total</dt>
              <dd className="tabular-nums">${subtotal + shipping}</dd>
            </div>
          </dl>
        </CardContent>
        <CardFooter>
          <Button type="submit">Continue</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
