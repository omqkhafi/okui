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
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

const methods = [
  { value: "card", title: "Card", text: "Charged today." },
  { value: "transfer", title: "Bank transfer", text: "Takes one to two days." },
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
          <CardTitle as="h3">Payment</CardTitle>
          <CardDescription>Your order is 3 items, $48.00 with delivery.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldSet>
            <FieldLegend variant="label">Payment method</FieldLegend>
            <Radio
              aria-label="Payment method"
              value={method}
              onValueChange={(value) => setMethod(String(value))}
              className="sm:grid-cols-2"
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
                </Field>
              ))}
            </Radio>
            {method === "card" ? (
              <FieldGroup>
                <Field name="holder">
                  <FieldLabel>Name on card</FieldLabel>
                  <Input
                    onValueChange={(value) => outcome(value, "input")} // @outcome
                    fullWidth
                    required
                    autoComplete="cc-name"
                    defaultValue="Sara Johnson"
                  />
                  <FieldError />
                </Field>
                <Field name="number">
                  <FieldLabel>Card number</FieldLabel>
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
                    <FieldLabel>Expiry</FieldLabel>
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
                    <FieldLabel>Security code</FieldLabel>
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
                We will email the bank details. The order ships when the payment arrives.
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
                <FieldLabel>Billing address is the same as delivery</FieldLabel>
              </FieldContent>
            </Field>
          </FieldSet>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">Pay $48.00</Button>
          {paid ? <p className="text-sm text-muted-foreground">Payment accepted</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
