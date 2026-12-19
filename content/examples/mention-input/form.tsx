"use client";

import { Button } from "@/components/okui/button";
import * as React from "react";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// With a `name` the field submits its text, and `required` blocks an empty one. Each mention is
// written as `[@label](type:id)`, so the server gets the ids. A `codec` changes the format.
export default function MentionInputFormExample() {
  const [sent, setSent] = React.useState("");
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("comment") ?? ""));
      }}
    >
      <Textarea
        aria-label="Comment"
        fullWidth
        name="comment"
        placeholder="Write a comment, @ to mention"
        required
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm">
          Send
        </Button>
      </div>
      {sent ? (
        <p dir="auto" className="text-sm break-all text-muted-foreground">
          {sent}
        </p>
      ) : null}
    </form>
  );
}
