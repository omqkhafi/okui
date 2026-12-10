"use client";

import { useState } from "react";

import { Avatar, AvatarGroup, AvatarGroupCount } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = ["نورة العتيبي", "خالد الشمري", "سارة القحطاني", "فهد الدوسري", "ريم الحربي"];

// The group says who already has access, and its count is a button that shows the rest. The page
// keeps the state, since the group does not expand by itself.
export default function AvatarContextShareExample() {
  const outcome = useOutcome(); // @outcome
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? people : people.slice(0, 3);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle as="h3">مشاركة هذا المستند</CardTitle>
        <CardDescription>يستطيع 5 أشخاص تحريره الآن.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <AvatarGroup aria-label="أصحاب الصلاحية">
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
            <FieldLabel>دعوة بالبريد الإلكتروني</FieldLabel>
            <Input
              onValueChange={outcome} // @outcome
              fullWidth
              type="email"
              autoComplete="off"
              placeholder="name@example.com"
            />
          </Field>
          <Button type="submit">دعوة</Button>
        </form>
      </CardContent>
    </Card>
  );
}
