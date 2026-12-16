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
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Notification settings. Two sets with a legend each, a disabled field that says why, and a
// responsive field that becomes a row when the form is wide enough.
export default function FieldContextNotificationsExample() {
  const outcome = useOutcome(); // @outcome
  const [saved, setSaved] = useState(false);

  return (
    <Card className="w-full max-w-xl">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(true);
        }}
        onChange={() => setSaved(false)}
      >
        <CardHeader>
          <CardTitle as="h3">Notifications</CardTitle>
          <CardDescription>Choose how and when we reach you.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <FieldSet>
              <FieldLegend>Channels</FieldLegend>
              <FieldGroup className="gap-5">
                <Field orientation="horizontal">
                  <Switch
                    onCheckedChange={(value) => outcome(value, "push")} // @outcome
                    name="push"
                    defaultChecked
                  />
                  <FieldContent>
                    <FieldLabel>Push notifications</FieldLabel>
                    <FieldDescription>On this device, as things happen.</FieldDescription>
                  </FieldContent>
                </Field>
                <Field orientation="horizontal">
                  <Switch
                    onCheckedChange={(value) => outcome(value, "email")} // @outcome
                    name="email"
                    defaultChecked
                  />
                  <FieldContent>
                    <FieldLabel>Email</FieldLabel>
                    <FieldDescription>A message for anything that needs a reply.</FieldDescription>
                  </FieldContent>
                </Field>
                <Field orientation="horizontal" disabled>
                  <Switch
                    onCheckedChange={(value) => outcome(value, "sms")} // @outcome
                    name="sms"
                  />
                  <FieldContent>
                    <FieldLabel>Text message</FieldLabel>
                    <FieldDescription>
                      Add a phone number to your profile to turn this on.
                    </FieldDescription>
                  </FieldContent>
                </Field>
              </FieldGroup>
            </FieldSet>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend variant="label">Tell me about</FieldLegend>
              <FieldGroup className="gap-3">
                <Field orientation="horizontal">
                  <Checkbox
                    onCheckedChange={(value) => outcome(value, "mentions")} // @outcome
                    name="mentions"
                    defaultChecked
                  />
                  <FieldLabel>Mentions and replies</FieldLabel>
                </Field>
                <Field orientation="horizontal">
                  <Checkbox
                    onCheckedChange={(value) => outcome(value, "assigned")} // @outcome
                    name="assigned"
                    defaultChecked
                  />
                  <FieldLabel>Tasks assigned to me</FieldLabel>
                </Field>
                <Field orientation="horizontal">
                  <Checkbox
                    onCheckedChange={(value) => outcome(value, "news")} // @outcome
                    name="news"
                  />
                  <FieldLabel>Product news</FieldLabel>
                </Field>
              </FieldGroup>
            </FieldSet>
            <FieldSeparator />
            <Field orientation="responsive" name="digest">
              <FieldContent>
                <FieldLabel>Digest</FieldLabel>
                <FieldDescription>Group what is not urgent into one message.</FieldDescription>
              </FieldContent>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                defaultValue="daily"
              >
                <SelectTrigger />
                <SelectContent>
                  <SelectItem value="never">Never</SelectItem>
                  <SelectItem value="daily">Every day</SelectItem>
                  <SelectItem value="weekly">Every week</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">Save settings</Button>
          {saved ? <p className="text-sm text-muted-foreground">Settings saved</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}
