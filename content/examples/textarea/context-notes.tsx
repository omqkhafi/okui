"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Textarea } from "@/components/okui/textarea";

const draft =
  "Agenda\n- Review the launch checklist\n- Decide the release date\n- Assign the follow-ups";

// A notes card. The bare variant is the text alone, so the Card is the box that the person sees,
// and it draws the focus with `focus-within`.
export default function TextareaContextNotesExample() {
  const [value, setValue] = useState(draft);
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <Card className="w-full max-w-md focus-within:ring-2 focus-within:ring-ring">
      <CardHeader>
        <CardTitle as="h3">Meeting notes</CardTitle>
      </CardHeader>
      <CardContent>
        <Textarea
          fullWidth
          variant="bare"
          aria-label="Meeting notes"
          placeholder="Write your notes"
          value={value}
          onValueChange={setValue}
        />
      </CardContent>
      <CardFooter className="justify-between text-sm text-muted-foreground">
        <span>{words} words</span>
        <Button variant="ghost" size="sm" disabled={!value} onClick={() => setValue("")}>
          Clear
        </Button>
      </CardFooter>
    </Card>
  );
}
