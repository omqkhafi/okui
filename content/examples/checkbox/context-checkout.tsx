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
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The billing address only asks for what is new: with the first box checked it is not shown.
export default function CheckboxContextCheckoutExample() {
  const outcome = useOutcome(); // @outcome
  const [same, setSame] = useState(true);

  return (
    <Card className="w-full max-w-md">
      <form onSubmit={(event) => event.preventDefault()}>
        <CardHeader>
          <CardTitle as="h3">Shipping address</CardTitle>
          <CardDescription>Where should we send your order?</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="name">
              <FieldLabel>Full name</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                autoComplete="name"
              />
            </Field>
            <Field name="street">
              <FieldLabel>Street address</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input 2")} // @outcome
                fullWidth
                autoComplete="street-address"
              />
            </Field>
            <Field name="city">
              <FieldLabel>City</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input 3")} // @outcome
                fullWidth
                autoComplete="address-level2"
              />
            </Field>
            <Field name="same" orientation="horizontal">
              <Checkbox checked={same} onCheckedChange={(next) => setSame(next === true)} />
              <FieldContent>
                <FieldLabel>Billing address is the same</FieldLabel>
                <FieldDescription>We will send the invoice to this address.</FieldDescription>
              </FieldContent>
            </Field>
            {same ? null : (
              <Field name="billing">
                <FieldLabel>Billing address</FieldLabel>
                <Input
                  onValueChange={(value) => outcome(value, "input 4")} // @outcome
                  fullWidth
                  autoComplete="billing street-address"
                />
              </Field>
            )}
            <Field name="save" orientation="horizontal">
              <Checkbox
                onCheckedChange={(value) => outcome(value, "checkbox")} // @outcome
                defaultChecked
              />
              <FieldLabel>Save this address for next time</FieldLabel>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit">Continue to payment</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
