"use client";

import { Button } from "@/components/okui/button";
import * as React from "react";

import {
  Textarea,
  createMentionController,
  serializeMentions,
  toMentionValue,
  type FieldTriggerOption,
  type MentionValue,
} from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// Enter submits and Shift+Enter adds a line, unless a list is open: then Enter chooses. A
// controller reads the field from the button and clears it. `serializeMentions` writes each
// mention as `[@label](type:id)`, which is what to store.
export default function MentionInputSubmitExample() {
  const [input] = React.useState(createMentionController);
  const [posted, setPosted] = React.useState("");
  function post(value: MentionValue) {
    if (!value.text.trim()) return;
    setPosted(serializeMentions(value));
    input.clear();
  }
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea
        aria-label="Comment"
        controller={input}
        fullWidth
        placeholder="Press Enter to post"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
        onSubmit={post}
      />
      <div className="flex justify-end">
        <Button size="sm" onClick={() => post(toMentionValue(input.getValue()))}>
          Post
        </Button>
      </div>
      {posted ? (
        <p dir="auto" className="text-sm break-all text-muted-foreground">
          {posted}
        </p>
      ) : null}
    </div>
  );
}
