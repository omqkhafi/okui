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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Inviting a teammate. The browser checks that the address is an email. Whether the person is
// already on the team is the server's to say, so it comes back through `invalid` and a message,
// and it is cleared as soon as the address changes.
export default function FieldContextInviteExample() {
  const outcome = useOutcome(); // @outcome
  const [taken, setTaken] = useState<string>();
  const [sent, setSent] = useState<string>();

  return (
    <Card className="w-full max-w-lg">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const email = String(new FormData(event.currentTarget).get("email"));
          if (email === "ada@example.com") {
            setTaken(email);
            setSent(undefined);
          } else {
            setTaken(undefined);
            setSent(email);
          }
        }}
      >
        <CardHeader>
          <CardTitle as="h3">Invite a teammate</CardTitle>
          <CardDescription>They get an email with a link that works for 7 days.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="email" invalid={taken ? true : undefined}>
              <FieldLabel>Email</FieldLabel>
              <Input
                fullWidth
                type="email"
                required
                autoComplete="off"
                placeholder="name@company.com"
                onValueChange={() => {
                  setTaken(undefined);
                  setSent(undefined);
                }}
              />
              <FieldDescription>Try ada@example.com to see the server say no.</FieldDescription>
              <FieldError match="valueMissing" />
              <FieldError match="typeMismatch" />
              {taken ? (
                <FieldError match>
                  <bdi>{taken}</bdi> is already on this team
                </FieldError>
              ) : null}
            </Field>
            <Field name="role">
              <FieldLabel>Role</FieldLabel>
              <Select
                onValueChange={(value) => outcome(value, "select")} // @outcome
                defaultValue="editor"
              >
                <SelectTrigger />
                <SelectContent>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <FieldDescription>
                Editors can change content. Admins can also invite.
              </FieldDescription>
            </Field>
            <Field name="note">
              <FieldLabel optional>Personal note</FieldLabel>
              <Textarea
                onValueChange={(value) => outcome(value, "textarea")} // @outcome
                fullWidth
                maxLength={240}
                placeholder="Say why you are inviting them"
              />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">Send invite</Button>
          {sent ? (
            <p className="text-sm text-muted-foreground">
              Invite sent to <bdi>{sent}</bdi>
            </p>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}
