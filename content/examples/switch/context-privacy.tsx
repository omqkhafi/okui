"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/okui/field";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Turning the public profile off turns the two settings that depend on it off and disables them.
// The reason is in their descriptions, so it is read with them.
export default function SwitchContextPrivacyExample() {
  const outcome = useOutcome(); // @outcome
  const [visible, setVisible] = useState(true);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle as="h3">Profile privacy</CardTitle>
        <CardDescription>Control what other people can see about you.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field orientation="horizontal">
            <Switch name="public" checked={visible} onCheckedChange={setVisible} />
            <FieldContent>
              <FieldLabel>Public profile</FieldLabel>
              <FieldDescription>Anyone with the link can view your profile.</FieldDescription>
            </FieldContent>
          </Field>
          <FieldSeparator />
          <Field orientation="horizontal" disabled={!visible}>
            <Switch
              onCheckedChange={(value) => outcome(value, "email")} // @outcome
              name="email"
              defaultChecked
            />
            <FieldContent>
              <FieldLabel>Show my email address</FieldLabel>
              <FieldDescription>
                {visible ? "Shown under your name." : "Turn on Public profile first."}
              </FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal" disabled={!visible}>
            <Switch
              onCheckedChange={(value) => outcome(value, "activity")} // @outcome
              name="activity"
            />
            <FieldContent>
              <FieldLabel>Show my recent activity</FieldLabel>
              <FieldDescription>
                {visible ? "Your last five contributions." : "Turn on Public profile first."}
              </FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
