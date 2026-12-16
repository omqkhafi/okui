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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A support request. The Field names the textarea, links its help and its error, and the native
// `required` and `minLength` decide what is valid.
export default function TextareaContextSupportExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState(false);

  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(true);
        }}
        onChange={() => setSent(false)}
      >
        <CardHeader>
          <CardTitle as="h3">Contact support</CardTitle>
          <CardDescription>We reply within one working day.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="topic">
              <FieldLabel>Topic</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                placeholder="Select a topic"
                defaultValue="billing"
              >
                <SelectTrigger />
                <SelectContent>
                  <SelectItem value="billing">Billing</SelectItem>
                  <SelectItem value="account">My account</SelectItem>
                  <SelectItem value="bug">Something is broken</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field name="message">
              <FieldLabel>What happened?</FieldLabel>
              <Textarea
                onValueChange={(value) => outcome(value, "textarea")} // @outcome
                fullWidth
                size="lg"
                required
                minLength={20}
                placeholder="Describe the problem and what you expected to happen"
              />
              <FieldDescription>Add the steps that lead to it, if you can.</FieldDescription>
              <FieldError />
            </Field>
            <Label>
              <Checkbox
                onCheckedChange={(value) => outcome(value, "diagnostics")} // @outcome
                name="diagnostics"
                defaultChecked
              />
              Attach diagnostic information
            </Label>
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">Send request</Button>
          {sent ? <p className="text-sm text-muted-foreground">Request sent</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
