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
import { Radio, RadioItem } from "@/components/okui/radio";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The rating is required: press Send without one and focus moves to the group.
export default function RadioContextFeedbackExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle as="h3">Thank you</CardTitle>
          <CardDescription>Your feedback goes straight to the team.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="ghost" onClick={() => setSent(false)}>
            Send another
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
          <CardTitle as="h3">How was your visit?</CardTitle>
          <CardDescription>It takes less than a minute.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="rating">
              <FieldLabel>Your rating</FieldLabel>
              <Radio
                onValueChange={(value) => outcome(value, "radioGroup")} // @outcome
                required
                className="flex flex-wrap gap-x-5 gap-y-2"
              >
                <Label>
                  <RadioItem value="poor" />
                  Poor
                </Label>
                <Label>
                  <RadioItem value="fair" />
                  Fair
                </Label>
                <Label>
                  <RadioItem value="good" />
                  Good
                </Label>
                <Label>
                  <RadioItem value="great" />
                  Great
                </Label>
              </Radio>
              <FieldError match="valueMissing" />
            </Field>
            <Field name="comment">
              <FieldLabel>Anything we should know?</FieldLabel>
              <Textarea
                onValueChange={(value) => outcome(value, "textarea")} // @outcome
                fullWidth
              />
              <FieldDescription>Optional.</FieldDescription>
            </Field>
            <Button type="submit" className="w-fit">
              Send feedback
            </Button>
          </FieldGroup>
        </CardContent>
      </form>
    </Card>
  );
}
