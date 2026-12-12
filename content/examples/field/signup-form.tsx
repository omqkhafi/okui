"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldSignupFormExample() {
  const outcome = useOutcome(); // @outcome
  const [created, setCreated] = useState(false);
  return (
    <form
      className="w-full max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        setCreated(true);
      }}
      onChange={() => setCreated(false)}
    >
      <FieldSet>
        <FieldLegend>Create an account</FieldLegend>
        <FieldDescription>Tell us a little about yourself. It takes a minute.</FieldDescription>
        <FieldGroup>
          <Field name="name">
            <FieldLabel>Full name</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input")} // @outcome
              fullWidth
              required
              autoComplete="name"
            />
            <FieldError />
          </Field>
          <Field name="email">
            <FieldLabel>Email</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input 2")} // @outcome
              fullWidth
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
            />
            <FieldDescription>We will send a confirmation to this address.</FieldDescription>
            <FieldError />
          </Field>
          <Field name="password">
            <FieldLabel>Password</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input 3")} // @outcome
              fullWidth
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
            <FieldError />
          </Field>
          <FieldSeparator />
          <Field name="bio">
            <FieldLabel optional>About you</FieldLabel>
            <Textarea
              onValueChange={(value) => outcome(value, "textarea")} // @outcome
              fullWidth
              maxLength={200}
            />
            <FieldDescription>Up to 200 characters.</FieldDescription>
            <FieldError />
          </Field>
          <Button type="submit">Create account</Button>
          {created ? <p className="text-sm text-muted-foreground">Account created</p> : null}
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
