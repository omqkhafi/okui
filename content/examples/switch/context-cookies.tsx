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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The necessary cookies are on and cannot change: the reason is in the description. The two
// buttons write the same state the switches show.
export default function SwitchContextCookiesExample() {
  const outcome = useOutcome(); // @outcome
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(true);
        }}
      >
        <CardHeader>
          <CardTitle as="h3">Cookie preferences</CardTitle>
          <CardDescription>Choose which cookies this site may use.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field orientation="horizontal" disabled>
              <Switch
                onCheckedChange={outcome} // @outcome
                defaultChecked
              />
              <FieldContent>
                <FieldLabel>Necessary</FieldLabel>
                <FieldDescription>Always on: the site needs them to work.</FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <Switch name="analytics" checked={analytics} onCheckedChange={setAnalytics} />
              <FieldContent>
                <FieldLabel>Analytics</FieldLabel>
                <FieldDescription>Helps us see which pages people use.</FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <Switch name="marketing" checked={marketing} onCheckedChange={setMarketing} />
              <FieldContent>
                <FieldLabel>Marketing</FieldLabel>
                <FieldDescription>Shows you offers that match your interests.</FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-wrap gap-2">
          <Button type="submit">Save choices</Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setAnalytics(true);
              setMarketing(true);
            }}
          >
            Accept all
          </Button>
          {saved ? <p className="text-sm text-muted-foreground">Your choices are saved.</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
