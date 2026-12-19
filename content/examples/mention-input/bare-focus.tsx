"use client";

import * as React from "react";
import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
];

function Option({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

// A bare field is the text alone, and while it has the focus it shows the caret and nothing else. Use
// that only where the place shows the text is editable; elsewhere give it `focusLine` (a line under
// the text) or `focusRing` (a rounded box and its halo), or use `soft`.
export default function MentionInputBareFocusExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Option label="Caret only">
        <Textarea
          variant="bare"
          fullWidth
          aria-label="Comment"
          placeholder="Write a comment, @ to mention"
          triggers={[
            {
              char: "@",
              insert: "token",
              type: "person",
              items: people,
            },
          ]}
        />
      </Option>
      <Option label="With line">
        <Textarea
          variant="bare"
          focusLine
          fullWidth
          aria-label="Comment"
          placeholder="Write a comment, @ to mention"
          triggers={[
            {
              char: "@",
              insert: "token",
              type: "person",
              items: people,
            },
          ]}
        />
      </Option>
      <Option label="With ring">
        <Textarea
          variant="bare"
          focusRing
          fullWidth
          aria-label="Comment"
          placeholder="Write a comment, @ to mention"
          triggers={[
            {
              char: "@",
              insert: "token",
              type: "person",
              items: people,
            },
          ]}
        />
      </Option>
    </div>
  );
}
