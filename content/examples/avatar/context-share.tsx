"use client";

import { useState } from "react";

import { Avatar, AvatarGroup, AvatarGroupCount } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  "Ada Lovelace",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Katherine Johnson",
];

// The group says who already has access, and its count is a button that shows the rest. The page
// keeps the state, since the group does not expand by itself.
export default function AvatarContextShareExample() {
  const outcome = useOutcome(); // @outcome
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? people : people.slice(0, 3);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle as="h3">Share this document</CardTitle>
        <CardDescription>5 people can already edit it.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <AvatarGroup aria-label="People with access">
          {shown.map((name) => (
            <Avatar key={name} name={name} />
          ))}
          <AvatarGroupCount
            count={people.length - 3}
            expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "−" : undefined}
          </AvatarGroupCount>
        </AvatarGroup>
        <form className="flex items-end gap-2" onSubmit={(event) => event.preventDefault()}>
          <Field name="email" className="flex-1">
            <FieldLabel>Invite by email</FieldLabel>
            <Input
              onValueChange={outcome} // @outcome
              fullWidth
              type="email"
              autoComplete="off"
              placeholder="name@example.com"
            />
          </Field>
          <Button type="submit">Invite</Button>
        </form>
      </CardContent>
    </Card>
  );
}
